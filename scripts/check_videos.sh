#!/usr/bin/env bash
# يفحص كل فيديو: oEmbed + حالة التشغيل بصفحة المشاهدة
for id in $(cat scripts/video_candidates.txt); do
  o=$(curl -s -o /dev/null -w '%{http_code}' "https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=$id&format=json")
  page=$(curl -sL -H 'Accept-Language: en' "https://www.youtube.com/watch?v=$id&hl=en")
  st=$(echo "$page" | grep -o '"playabilityStatus":{"status":"[A-Z_]*"' | head -1 | sed 's/.*"status":"//; s/"//')
  echo "VID $id oembed=$o play=${st:-?}"
done
