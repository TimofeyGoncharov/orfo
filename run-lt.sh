#!/bin/bash

java \
  -cp language-server/lt/languagetool-server.jar:language-server/lt/lib/* \
  org.languagetool.server.HTTPServer \
  --port 8010 \
  --allow-origin "false" \
  --hunspellDir dictionaries/hunspell \
  --additionalDictionary ./dictionaries/mega-dict.txt\
  --public
