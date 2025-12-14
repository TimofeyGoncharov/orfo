import { useEffect, useState } from "react";
import { Table, Button, Popconfirm, message, Input, Space } from "antd";
import { DeleteOutlined, ReloadOutlined } from "@ant-design/icons";

export default function UserDictionary() {
  const [words, setWords] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  async function loadDict() {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:4000/api/dictionary");
      const data = await res.json();
      setWords(data.words || []);
      setFiltered(data.words || []);
    } catch (e) {
      message.error("Не удалось загрузить словарь");
    }
    setLoading(false);
  }

  async function deleteWord(word) {
    try {
      await fetch(`http://localhost:4000/api/dictionary/${word}`, {
        method: "DELETE",
      });
      message.success(`Слово "${word}" удалено`);
      loadDict();
    } catch (e) {
      message.error("Ошибка при удалении слова");
    }
  }

  function handleSearch(value) {
    setSearch(value);
    if (!value.trim()) {
      setFiltered(words);
      return;
    }
    const f = words.filter((w) =>
      w.toLowerCase().includes(value.toLowerCase())
    );
    setFiltered(f);
  }

  const columns = [
    {
      title: "Слово",
      dataIndex: "word",
      key: "word",
      sorter: (a, b) => a.word.localeCompare(b.word),
    },
    {
      title: "Действия",
      key: "actions",
      width: 120,
      render: (_, record) => (
        <Popconfirm
          title={`Удалить слово "${record.word}"?`}
          onConfirm={() => deleteWord(record.word)}
          okText="Да"
          cancelText="Нет"
        >
          <Button danger icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ];

  useEffect(() => {
    loadDict();
  }, []);

  return (
    <div style={{ padding: 24 }}>
      <h2>Пользовательский словарь</h2>

      <Space style={{ marginBottom: 16 }}>
        <Input
          placeholder="Поиск по словарю"
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          allowClear
          style={{ width: 260 }}
        />
        <Button icon={<ReloadOutlined />} onClick={loadDict}>
          Обновить
        </Button>
      </Space>

      <Table
        dataSource={filtered.map((w) => ({ key: w, word: w }))}
        columns={columns}
        pagination={{ pageSize: 10 }}
        loading={loading}
      />
    </div>
  );
}
