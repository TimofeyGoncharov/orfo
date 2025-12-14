import { useState, useRef, useEffect } from "react";
import {
  Layout,
  Button,
  Typography,
  Space,
  Card,
  message,
  Divider,
} from "antd";

import UserDictionary from "./UserDictionary.jsx";

const { Header, Content, Sider } = Layout;
const { Text, Title } = Typography;

export default function App() {
  const [text, setText] = useState("");
  const [matches, setMatches] = useState([]);
  const [baseText, setBaseText] = useState("");
  const [history, setHistory] = useState([]);
  const [dictOpen, setDictOpen] = useState(false);
  const textareaRef = useRef(null);

  async function addToDictionary(match) {
    const word = match.context.text.substr(
      match.context.offset,
      match.context.length
    );

    await fetch("http://localhost:4000/api/add-word", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ word }),
    });

    message.success(`Слово "${word}" добавлено в словарь`);
    await check();
  }

  async function check() {
    if (!text.trim()) {
      setMatches([]);
      setBaseText(text);
      return;
    }

    try {
      const res = await fetch("http://localhost:4000/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      const data = await res.json();
      setMatches(data.matches || []);
      setBaseText(text);
    } catch (e) {
      message.error("Ошибка запроса к серверу");
      console.error(e);
    }
  }

  async function applyFix(match) {
    if (!match.replacements?.length) return;

    const suggestion = match.replacements[0].value;

    const { offset, length } = match;

    const newText =
      text.slice(0, offset) + suggestion + text.slice(offset + length);

    setHistory((prev) => [...prev, text]);
    setText(newText);
  }

  function applyAllFixes() {
    if (!matches.length) return;

    let t = text;
    let shift = 0;

    setHistory((prev) => [...prev, text]);

    matches.forEach((m) => {
      if (!m.replacements?.length) return;

      const replacement = m.replacements[0].value;
      const start = m.offset + shift;
      const end = start + m.length;

      t = t.slice(0, start) + replacement + t.slice(end);
      shift += replacement.length - m.length;
    });

    setText(t);
    setMatches([]);
  }

  function undoLast() {
    setHistory((prev) => {
      if (!prev.length) return prev;

      const last = prev[prev.length - 1];
      setText(last);
      setMatches([]);

      return prev.slice(0, -1);
    });
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function getHighlightedHtml() {
    if (!matches.length || !baseText) return escapeHtml(text || "");

    let result = "";
    let lastIndex = 0;

    matches.forEach((m) => {
      const start = m.offset;
      const end = m.offset + m.length;

      if (start > lastIndex) {
        result += escapeHtml(baseText.slice(lastIndex, start));
      }

      const fragment = baseText.slice(start, end);
      result += `<span style="background: rgba(255, 77, 79, 0.35); border-bottom: 2px solid red;">${escapeHtml(
        fragment
      )}</span>`;

      lastIndex = end;
    });

    if (lastIndex < baseText.length) {
      result += escapeHtml(baseText.slice(lastIndex));
    }

    return result;
  }

  useEffect(() => {
    if (!textareaRef.current) return;
    const ta = textareaRef.current;
    ta.style.height = "auto";
    ta.style.height = ta.scrollHeight + "px";
  }, [text]);

  useEffect(() => {
    if (text === baseText) return;
    check();
  }, [text]);

  return (
    <Layout style={{ height: "100vh" }}>
      <Header style={{ background: "#fff", borderBottom: "1px solid #ddd" }}>
        <Title level={3} style={{ margin: 0, textAlign: "center" }}>
          Сервис проверки орфографии для Сергея Анатольевича
        </Title>
      </Header>

      <Layout>
        {/* Левая часть */}
        <Content style={{ padding: 20 }}>
          <Space style={{ marginBottom: 20 }}>
            <Button type="primary" onClick={check}>
              Проверить
            </Button>

            <Button
              onClick={applyAllFixes}
              disabled={!matches.length}
              type="default"
            >
              Исправить всё
            </Button>

            <Button onClick={undoLast} disabled={!history.length}>
              Отменить
            </Button>

            <Button onClick={() => setDictOpen(true)}>Словарик</Button>
          </Space>

          {/* Редактор */}
          <div style={{ position: "relative" }}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                padding: 10,
                whiteSpace: "pre-wrap",
                wordWrap: "break-word",
                color: "#000",
                pointerEvents: "none",
              }}
              dangerouslySetInnerHTML={{ __html: getHighlightedHtml() }}
            />

            <textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setMatches([]);
                setBaseText(e.target.value);
              }}
              placeholder="Введите текст…"
              style={{
                width: "100%",
                minHeight: 160,
                resize: "none",
                padding: 10,
                borderRadius: 6,
                border: "1px solid #ccc",
                background: "transparent",
                color: "transparent",
                caretColor: "#000",
                font: "inherit",
                lineHeight: "1.5",
                zIndex: 1,
              }}
            />
          </div>
        </Content>

        {/* Правая панель */}
        <Sider
          width={380}
          theme="light"
          style={{
            borderLeft: "1px solid #ddd",
            overflowY: "auto",
            padding: 20,
          }}
        >
          <Title level={4}>Ошибки ({matches.length})</Title>

          {!matches.length && (
            <Text type="secondary">
              Ошибок нет или проверка еще не запускалась.
            </Text>
          )}

          <Space direction="vertical" style={{ width: "100%" }}>
            {matches.map((m, i) => (
              <Card size="small" key={i}>
                <Text strong>{m.message}</Text>

                <div style={{ marginTop: 6 }}>
                  <b>Фрагмент:</b>{" "}
                  <i>
                    {m.context.text.substr(m.context.offset, m.context.length)}
                  </i>
                </div>

                {!!m.replacements?.length && (
                  <div style={{ marginTop: 6 }}>
                    <b>Вариант:</b> {m.replacements[0].value}
                  </div>
                )}

                <div style={{ fontSize: 12, marginTop: 6, color: "#777" }}>
                  {m.rule?.description} ({m.rule?.id})
                </div>

                <Divider />

                <Space>
                  <Button size="small" onClick={() => applyFix(m)}>
                    Исправить
                  </Button>

                  <Button
                    size="small"
                    type="default"
                    onClick={() => addToDictionary(m)}
                  >
                    Добавить в словарь
                  </Button>
                </Space>
              </Card>
            ))}
          </Space>
        </Sider>
      </Layout>

      <UserDictionary open={dictOpen} onClose={() => setDictOpen(false)} />
    </Layout>
  );
}
