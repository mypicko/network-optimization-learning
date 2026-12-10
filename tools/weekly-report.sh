#!/usr/bin/env bash
# 访问统计周报：到服务器上的自建 Umami 数据库做只读聚合查询，在本机生成中文报告（默认 HTML，用浏览器打开）
# 用法：bash tools/weekly-report.sh                   统计截至昨天的最近 7 天
#       bash tools/weekly-report.sh 2026-12-06        统计截至指定日期（含当天）的 7 天
#       REPORT_DAYS=30 bash tools/weekly-report.sh    改统计天数
#       REPORT_FORMAT=md bash tools/weekly-report.sh  改成输出 Markdown
# 链接巡检：tools/out/links-latest.json 是 3 天内生成的就一并写进周报（定时任务会先跑 tools/check-links.cjs）
# 需要：能用 SSH 密钥登录服务器（默认别名 learn-server，可用 STATS_HOST 覆盖），本机有 node
# 隐私：查询只返回聚合数字；数据库密码留在服务器的 /opt/umami/.env 里，脚本不读取也不传输
set -euo pipefail

HOST="${STATS_HOST:-learn-server}"
SITE="${UMAMI_WEBSITE_ID:-890e2f78-ac60-41a0-9685-b81ce6e13f74}"
# 主站 promptso.top（AI API 价格榜）在同一个 Umami 里，周报最后附一节它的概览
MAIN_SITE="${UMAMI_MAIN_WEBSITE_ID:-484dceba-f687-467e-9693-d3d5402b7a17}"
DAYS="${REPORT_DAYS:-7}"
END_DAY="${1:-$(date -v-1d +%F 2>/dev/null || date -d yesterday +%F)}"
DIR="$(cd "$(dirname "$0")" && pwd)"
OUT_DIR="$DIR/out"
FORMAT="${REPORT_FORMAT:-html}"
[[ "$FORMAT" == html || "$FORMAT" == md ]] || { echo "REPORT_FORMAT 只能是 html 或 md：$FORMAT" >&2; exit 1; }
OUT="$OUT_DIR/weekly-${END_DAY}.${FORMAT}"

UUID_RE='^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
[[ "$SITE" =~ $UUID_RE && "$MAIN_SITE" =~ $UUID_RE ]] || { echo "网站 ID 应为 UUID：$SITE / $MAIN_SITE" >&2; exit 1; }
[[ "$END_DAY" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]] || { echo "日期格式应为 YYYY-MM-DD：$END_DAY" >&2; exit 1; }
[[ "$DAYS" =~ ^[0-9]+$ ]] && (( DAYS >= 1 && DAYS <= 92 )) || { echo "REPORT_DAYS 应为 1–92 的整数：$DAYS" >&2; exit 1; }
mkdir -p "$OUT_DIR"

JSON="$(ssh -o BatchMode=yes "$HOST" \
  "cd /opt/umami && docker compose exec -T db psql -U umami -d umami -X -q -v site=$SITE -v main_site=$MAIN_SITE -v days=$DAYS -v end_day=$END_DAY" \
  < "$DIR/weekly-report.sql")" || { echo "查询失败：检查 SSH 能否登录 $HOST、Umami 容器是否在运行" >&2; exit 1; }

FLAGS=(--links "$OUT_DIR/links-latest.json"); [ "$FORMAT" = md ] && FLAGS+=(--md)
printf '%s' "$JSON" | node "$DIR/weekly-report.cjs" "${FLAGS[@]}" > "$OUT"
echo "周报已生成：$OUT"
[ -n "${STATS_NO_OPEN:-}" ] || { command -v open >/dev/null && open "$OUT"; } || true
