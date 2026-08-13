import React, { useState } from "react";
import { Layout, Space, Select, Button, Modal } from "antd";
import { RedoOutlined, SettingOutlined } from "@ant-design/icons";
import KlondikeBoard from "./components/KlondikeBoard";
import SpiderBoard from "./components/SpiderBoard";
import { GameMode, SuitsCount } from "./types";
import "./App.css";

const { Header, Content, Footer } = Layout;

const App: React.FC = () => {
  const [gameMode, setGameMode] = useState<GameMode>("klondike");
  const [spiderSuits, setSpiderSuits] = useState<SuitsCount>(1);
  const [gameKey, setGameKey] = useState(0);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const startNewGame = () => {
    setGameKey((prev) => prev + 1);
    setIsModalVisible(false);
  };

  const handleModeChange = (value: GameMode) => {
    setGameMode(value);
    setGameKey((prev) => prev + 1);
  };

  const handleSuitsChange = (value: SuitsCount) => {
    setSpiderSuits(value);
    setGameKey((prev) => prev + 1);
  };

  return (
    <Layout className="layout">
      <Header className="header">
        <div className="logo">Solitaire</div>
        <Space>
          <Select
            value={gameMode}
            onChange={handleModeChange}
            style={{ width: 120 }}
            options={[
              { value: "klondike", label: "Klondike" },
              { value: "spider", label: "Spider" },
            ]}
          />
          {gameMode === "spider" && (
            <Select
              value={spiderSuits}
              onChange={handleSuitsChange}
              style={{ width: 100 }}
              options={[
                { value: 1, label: "1 Suit" },
                { value: 2, label: "2 Suits" },
                { value: 4, label: "4 Suits" },
              ]}
            />
          )}
          <Button icon={<RedoOutlined />} onClick={startNewGame}>
            New Game
          </Button>
          <Button
            icon={<SettingOutlined />}
            onClick={() => setIsModalVisible(true)}
          />
        </Space>
      </Header>
      <Content className="content">
        {gameMode === "klondike" ? (
          <KlondikeBoard key={gameKey} />
        ) : (
          <SpiderBoard key={gameKey} suitsCount={spiderSuits} />
        )}
      </Content>
      <Footer className="footer">Solitaire Game ©2024</Footer>
      <Modal
        title="Game Options"
        open={isModalVisible}
        onOk={startNewGame}
        onCancel={() => setIsModalVisible(false)}
      >
        <p>Options: sound on/off, etc. (not implemented yet)</p>
      </Modal>
    </Layout>
  );
};

export default App;
