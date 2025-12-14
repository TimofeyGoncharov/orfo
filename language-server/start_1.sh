LT="LanguageTool-5.2"

java \
  -cp "$LT/languagetool-server.jar:$LT/libs/*" \
  org.languagetool.server.HTTPServer \
  --additionalDictionary dictionaries/runtime/combined.dict \
  --port 8020 \
  --public \
  --allow-origin "*"
