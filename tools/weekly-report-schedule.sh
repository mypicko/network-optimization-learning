#!/usr/bin/env bash
# 每周一自动生成访问统计周报（macOS launchd 定时任务，只在本机运行）
# 用法：bash tools/weekly-report-schedule.sh install     安装：每周一 9:00 运行 tools/weekly-report.sh
#       bash tools/weekly-report-schedule.sh uninstall   卸载
#       bash tools/weekly-report-schedule.sh status      查看是否已安装、最近一次运行日志
#       bash tools/weekly-report-schedule.sh run         立刻按定时任务的方式跑一次（用来验证）
# 流程：先跑链接巡检（tools/check-links.cjs，约 10–15 分钟），再生成周报，巡检结果写在周报第七节；巡检出错不影响周报。
# 说明：电脑在周一 9:00 处于睡眠时，launchd 会在唤醒后补跑一次；关机错过的不补。
#       生成后自动打开报告并弹出系统通知；运行日志在 tools/out/schedule.log。
#       改时间：设置 REPORT_WEEKDAY（0=周日，1=周一…）、REPORT_HOUR、REPORT_MINUTE 后重新 install。
set -euo pipefail

LABEL="top.promptso.learn.weekly-report"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
DIR="$(cd "$(dirname "$0")" && pwd)"
LOG="$DIR/out/schedule.log"
WEEKDAY="${REPORT_WEEKDAY:-1}"
HOUR="${REPORT_HOUR:-9}"
MINUTE="${REPORT_MINUTE:-0}"

xml_escape() { sed -e 's/&/\&amp;/g' -e 's/</\&lt;/g' -e 's/>/\&gt;/g' <<<"$1"; }

install() {
  local node_bin; node_bin="$(command -v node)" || { echo "找不到 node，先安装 Node.js" >&2; exit 1; }
  local path_env; path_env="$(dirname "$node_bin"):/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"
  mkdir -p "$DIR/out" "$(dirname "$PLIST")"
  cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array>
    <string>/bin/bash</string>
    <string>$(xml_escape "$DIR/weekly-report-schedule.sh")</string>
    <string>run</string>
  </array>
  <key>EnvironmentVariables</key>
  <dict><key>PATH</key><string>$(xml_escape "$path_env")</string></dict>
  <key>StartCalendarInterval</key>
  <dict>
    <key>Weekday</key><integer>$WEEKDAY</integer>
    <key>Hour</key><integer>$HOUR</integer>
    <key>Minute</key><integer>$MINUTE</integer>
  </dict>
  <key>StandardOutPath</key><string>$(xml_escape "$LOG")</string>
  <key>StandardErrorPath</key><string>$(xml_escape "$LOG")</string>
</dict>
</plist>
EOF
  launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
  launchctl bootstrap "gui/$(id -u)" "$PLIST"
  printf '已安装：每周%s %02d:%02d 自动生成周报（定时任务文件：%s）\n' \
    "$(cut -d' ' -f$((WEEKDAY + 1)) <<<"日 一 二 三 四 五 六")" "$HOUR" "$MINUTE" "$PLIST"
}

uninstall() {
  launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
  rm -f "$PLIST"
  echo "已卸载周报定时任务"
}

status() {
  if launchctl print "gui/$(id -u)/$LABEL" >/dev/null 2>&1; then
    echo "定时任务：已安装（$PLIST）"
  else
    echo "定时任务：未安装"
  fi
  [ -f "$LOG" ] && { echo "最近日志："; tail -n 5 "$LOG"; } || true
}

notify() { osascript -e "display notification \"$1\" with title \"通途 · 访问统计周报\"" >/dev/null 2>&1 || true; }

run() {
  echo "[$(date '+%F %T')] 开始链接巡检"
  node "$DIR/check-links.cjs" 2>&1 | tail -n 30 || echo "链接巡检出错，本次周报不含巡检结果"
  echo "[$(date '+%F %T')] 开始生成周报"
  if out="$(bash "$DIR/weekly-report.sh" 2>&1)"; then
    echo "$out"
    notify "本周周报已生成并打开"
  else
    echo "$out"
    notify "周报生成失败，详情见 tools/out/schedule.log"
    exit 1
  fi
}

case "${1:-}" in
  install) install ;;
  uninstall) uninstall ;;
  status) status ;;
  run) run ;;
  *) sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//'; exit 1 ;;
esac
