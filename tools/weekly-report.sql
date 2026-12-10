-- 访问统计周报的数据查询（自建 Umami 的 PostgreSQL，只读）
-- 由 tools/weekly-report.sh 通过 SSH 送到服务器执行，输出一行 JSON，再由 tools/weekly-report.cjs 排版
-- 变量：site = 学习站网站 ID，main_site = 主站 promptso.top 的网站 ID，days = 统计天数，end_day = 截止日期（含当天，北京时间，YYYY-MM-DD）
-- 隐私：只做聚合统计，不输出 session_id、IP、城市等能定位到个人的字段
\set ON_ERROR_STOP on
\pset format unaligned
\pset tuples_only on

with
bounds as (
  select ((:'end_day')::date + 1 - (:'days')::int) as cur_start,
         ((:'end_day')::date + 1) as cur_end,
         ((:'end_day')::date + 1 - 2 * (:'days')::int) as prev_start
),
ev as (
  select e.*, (e.created_at at time zone 'Asia/Shanghai') as local_at
  from website_event e
  where e.website_id = (:'site')::uuid
    and e.created_at >= ((select prev_start from bounds)::timestamp at time zone 'Asia/Shanghai')
    and e.created_at <  ((select cur_end from bounds)::timestamp at time zone 'Asia/Shanghai')
),
cur as (select * from ev where local_at >= (select cur_start from bounds)),
prev as (select * from ev where local_at < (select cur_start from bounds)),
-- 主站 promptso.top（AI API 价格榜）：只出概览、每日、热门页面和来源，不看学习行为事件
mev as (
  select e.session_id, e.visit_id, e.url_path, e.url_query, e.referrer_domain, e.event_type,
         (e.created_at at time zone 'Asia/Shanghai') as local_at
  from website_event e
  where e.website_id = (:'main_site')::uuid and e.event_type = 1
    and e.created_at >= ((select prev_start from bounds)::timestamp at time zone 'Asia/Shanghai')
    and e.created_at <  ((select cur_end from bounds)::timestamp at time zone 'Asia/Shanghai')
),
mcur as (select * from mev where local_at >= (select cur_start from bounds)),
mprev as (select * from mev where local_at < (select cur_start from bounds)),
-- 自定义事件的属性：每个事件一行，常用键展开成列
cur_events as (
  select c.event_id, c.event_name, c.url_path,
         max(d.string_value) filter (where d.data_key = 'topic') as topic,
         max(d.string_value) filter (where d.data_key = 'module') as module,
         max(d.string_value) filter (where d.data_key = 'lesson') as lesson,
         max(d.string_value) filter (where d.data_key = 'tool') as tool,
         max(d.string_value) filter (where d.data_key = 'term') as term,
         max(d.string_value) filter (where d.data_key = 'host') as host,
         max(d.string_value) filter (where d.data_key = 'case') as case_id,
         max(d.number_value) filter (where d.data_key = 'hits') as hits,
         max(d.number_value) filter (where d.data_key = 'percent') as percent,
         max(d.number_value) filter (where d.data_key = 'count') as qcount,
         max(d.number_value) filter (where d.data_key = 'minutes') as minutes
  from cur c left join event_data d on d.website_event_id = c.event_id
  where c.event_type = 2
  group by c.event_id, c.event_name, c.url_path
),
-- AI 助手带来的访问：来源域名是常见 AI 产品，或网址带 utm_source=chatgpt.com 这类标记（ChatGPT、Perplexity 引用链接会带）；整域名匹配，避免误把相似域名算进来
ai_pattern as (select '(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com|poe\.com|phind\.com|doubao\.com|kimi\.com|kimi\.moonshot\.cn|yuanbao\.tencent\.com|deepseek\.com|tongyi\.aliyun\.com|tongyi\.com|qianwen\.com|metaso\.cn|yiyan\.baidu\.com|chatglm\.cn|xinghuo\.xfyun\.cn|hailuoai\.com)$'::text as re),
summary as (
  select json_build_object(
    'pv',       (select count(*) from cur where event_type = 1),
    'visitors', (select count(distinct session_id) from cur where event_type = 1),
    'visits',   (select count(distinct visit_id) from cur where event_type = 1),
    'events',   (select count(*) from cur where event_type = 2),
    'prev_pv',       (select count(*) from prev where event_type = 1),
    'prev_visitors', (select count(distinct session_id) from prev where event_type = 1),
    'prev_visits',   (select count(distinct visit_id) from prev where event_type = 1),
    'prev_events',   (select count(*) from prev where event_type = 2)
  ) as j
),
daily as (
  select coalesce(json_agg(json_build_object('day', day, 'pv', pv, 'visitors', uv) order by day), '[]') as j
  from (
    select to_char(local_at::date, 'MM-DD') as day, count(*) as pv, count(distinct session_id) as uv
    from cur where event_type = 1 group by local_at::date
  ) t
),
pages as (
  select coalesce(json_agg(json_build_object('path', path, 'topic', topic, 'pv', pv, 'visitors', uv) order by pv desc), '[]') as j
  from (
    select url_path as path, substring(coalesce(url_query, '') from '(?:^|&)t=([a-z0-9]+)') as topic,
           count(*) as pv, count(distinct session_id) as uv
    from cur where event_type = 1 group by 1, 2 order by 3 desc limit 15
  ) t
),
referrers as (
  select coalesce(json_agg(json_build_object('domain', domain, 'visits', n) order by n desc), '[]') as j
  from (
    select referrer_domain as domain, count(distinct visit_id) as n
    from cur where event_type = 1 and coalesce(referrer_domain, '') <> '' and referrer_domain not like '%promptso.top'
    group by 1 order by 2 desc limit 10
  ) t
),
sessions as (
  select s.* from session s where s.session_id in (select distinct session_id from cur where event_type = 1)
),
devices as (
  select json_build_object(
    'device',  (select coalesce(json_agg(json_build_object('name', k, 'n', n) order by n desc), '[]') from (select coalesce(device, '未知') k, count(*) n from sessions group by 1) a),
    'os',      (select coalesce(json_agg(json_build_object('name', k, 'n', n) order by n desc), '[]') from (select coalesce(os, '未知') k, count(*) n from sessions group by 1 order by 2 desc limit 6) a),
    'browser', (select coalesce(json_agg(json_build_object('name', k, 'n', n) order by n desc), '[]') from (select coalesce(browser, '未知') k, count(*) n from sessions group by 1 order by 2 desc limit 6) a),
    'country', (select coalesce(json_agg(json_build_object('name', k, 'n', n) order by n desc), '[]') from (select coalesce(country, '未知') k, count(*) n from sessions group by 1 order by 2 desc limit 6) a)
  ) as j
),
event_counts as (
  select coalesce(json_agg(json_build_object('name', event_name, 'n', n, 'prev', p) order by n desc), '[]') as j
  from (
    select coalesce(c.event_name, p.event_name) as event_name, coalesce(c.n, 0) as n, coalesce(p.n, 0) as p
    from (select event_name, count(*) n from cur where event_type = 2 group by 1) c
    full join (select event_name, count(*) n from prev where event_type = 2 group by 1) p using (event_name)
  ) t
),
exams as (
  select coalesce(json_agg(json_build_object('topic', topic, 'n', n, 'avg_percent', avg_p, 'avg_count', avg_c, 'avg_minutes', avg_m) order by n desc), '[]') as j
  from (
    select coalesce(topic, '未知') as topic, count(*) n, round(avg(percent)) avg_p, round(avg(qcount)) avg_c, round(avg(minutes)) avg_m
    from cur_events where event_name = '交卷' group by 1
  ) t
),
top_of as (
  -- 各类事件里最常出现的对象（模块、课程、工具、外链域名、案例）
  select json_build_object(
    'modules', (select coalesce(json_agg(json_build_object('topic', topic, 'name', module, 'n', n) order by n desc), '[]') from (select topic, module, count(*) n from cur_events where event_name = '模块完成' group by 1, 2 order by 3 desc limit 10) a),
    'videos',  (select coalesce(json_agg(json_build_object('topic', topic, 'name', nullif(module, ''), 'n', n) order by n desc), '[]') from (select topic, module, count(*) n from cur_events where event_name = '看视频' group by 1, 2 order by 3 desc limit 10) a),
    'lessons', (select coalesce(json_agg(json_build_object('topic', topic, 'name', lesson, 'n', n) order by n desc), '[]') from (select topic, lesson, count(*) n from cur_events where event_name = '快速入门-完成本课' group by 1, 2 order by 3 desc limit 10) a),
    'tools',   (select coalesce(json_agg(json_build_object('name', tool, 'n', n) order by n desc), '[]') from (select tool, count(*) n from cur_events where event_name = '使用计算工具' group by 1 order by 2 desc limit 10) a),
    'hosts',   (select coalesce(json_agg(json_build_object('name', host, 'n', n) order by n desc), '[]') from (select host, count(*) n from cur_events where event_name = '打开外链' group by 1 order by 2 desc limit 10) a),
    'cases',   (select coalesce(json_agg(json_build_object('topic', topic, 'name', case_id, 'n', n) order by n desc), '[]') from (select topic, case_id, count(*) n from cur_events where event_name = '案例作答' group by 1, 2 order by 3 desc limit 10) a),
    -- 站内搜索只按术语统计（前端只在搜索词是术语表里的术语时才上报，旧版上报的搜索原文 keyword 不再读取）
    'searches', (select coalesce(json_agg(json_build_object('name', term, 'n', n, 'zero', zero) order by n desc), '[]') from (select term, count(*) n, bool_or(hits = 0) zero from cur_events where event_name = '站内搜索' and term is not null group by 1 order by 2 desc limit 15) a),
    'search_stats', (select json_build_object('n', count(*), 'zero', count(*) filter (where hits = 0)) from cur_events where event_name = '站内搜索')
  ) as j
),
main_site as (
  select json_build_object(
    'summary', json_build_object(
      'pv', (select count(*) from mcur), 'visitors', (select count(distinct session_id) from mcur),
      'visits', (select count(distinct visit_id) from mcur),
      'prev_pv', (select count(*) from mprev), 'prev_visitors', (select count(distinct session_id) from mprev),
      'prev_visits', (select count(distinct visit_id) from mprev)),
    'daily', (select coalesce(json_agg(json_build_object('day', day, 'pv', pv, 'visitors', uv) order by day), '[]') from (
      select to_char(local_at::date, 'MM-DD') as day, count(*) pv, count(distinct session_id) uv from mcur group by local_at::date) a),
    'pages', (select coalesce(json_agg(json_build_object('path', path, 'pv', pv, 'visitors', uv) order by pv desc), '[]') from (
      select url_path as path, count(*) pv, count(distinct session_id) uv from mcur group by 1 order by 2 desc limit 10) a),
    'ai_referrers', (select coalesce(json_agg(json_build_object('name', src, 'visits', n) order by n desc), '[]') from (
      select case when utm ~ (select re from ai_pattern) then utm else ref end as src, count(distinct visit_id) n
      from (select visit_id, lower(coalesce(referrer_domain, '')) as ref,
                   lower(coalesce(substring(url_query from '(?:^|&)utm_source=([^&]+)'), '')) as utm
            from mcur) x
      where ref ~ (select re from ai_pattern) or utm ~ (select re from ai_pattern)
      group by 1 order by 2 desc limit 10) a),
    'referrers', (select coalesce(json_agg(json_build_object('domain', domain, 'visits', n) order by n desc), '[]') from (
      select referrer_domain as domain, count(distinct visit_id) n from mcur
      where coalesce(referrer_domain, '') <> '' and referrer_domain not like '%promptso.top'
      group by 1 order by 2 desc limit 10) a)
  ) as j
)
select json_build_object(
  'range', (select json_build_object('start', cur_start, 'end', cur_end - 1, 'days', (:'days')::int) from bounds),
  'summary', (select j from summary),
  'daily', (select j from daily),
  'pages', (select j from pages),
  'referrers', (select j from referrers),
  'devices', (select j from devices),
  'events', (select j from event_counts),
  'exams', (select j from exams),
  'top', (select j from top_of),
  'ai_referrers', (select coalesce(json_agg(json_build_object('name', src, 'visits', n) order by n desc), '[]') from (
      select case when utm ~ (select re from ai_pattern) then utm else ref end as src, count(distinct visit_id) n
      from (select visit_id, lower(coalesce(referrer_domain, '')) as ref,
                   lower(coalesce(substring(url_query from '(?:^|&)utm_source=([^&]+)'), '')) as utm
            from cur where event_type = 1) x
      where ref ~ (select re from ai_pattern) or utm ~ (select re from ai_pattern)
      group by 1 order by 2 desc limit 10) a),
  'main', (select j from main_site)
);
