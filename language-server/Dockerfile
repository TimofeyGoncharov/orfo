FROM eclipse-temurin:17-jdk-jammy

ENV LT_VERSION=6.4
ENV WORKDIR=/opt/LanguageTool-${LT_VERSION}

WORKDIR ${WORKDIR}

# 1. Устанавливаем зависимости
RUN apt-get update && apt-get install -y curl unzip wget && rm -rf /var/lib/apt/lists/*

# 2. Скачиваем LanguageTool
RUN wget https://languagetool.org/download/LanguageTool-${LT_VERSION}.zip && \
    unzip LanguageTool-${LT_VERSION}.zip && \
    rm LanguageTool-${LT_VERSION}.zip && \
    mv LanguageTool-${LT_VERSION}/* . && \
    rmdir LanguageTool-${LT_VERSION}

# 3. Скачиваем fastText модель
RUN wget https://dl.fbaipublicfiles.com/fasttext/supervised-models/lid.176.bin && \
    mkdir -p fasttext && mv lid.176.bin fasttext/

# 4. Подключаем папку кастомных словарей
RUN mkdir -p custom-dictionaries

# 5. Подключаем кастомные правила
RUN mkdir -p custom-rules

COPY rules/*.xml custom-rules/

# 7. Добавляем entrypoint
COPY entrypoint.sh .
RUN chmod +x entrypoint.sh

EXPOSE 8010

CMD ["./entrypoint.sh"]
