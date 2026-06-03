// app/page.tsx
"use client";

import { useState } from "react";

type Player = {
  id: string;
  name: string;
  score: number;
  misses: number;
  isEliminated: boolean;
  history: number[];
};

export default function MolkkyApp() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [newPlayerName, setNewPlayerName] = useState("");
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  // プレイヤー追加
  const addPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlayerName.trim()) return;
    setPlayers([
      ...players,
      {
        id: crypto.randomUUID(),
        name: newPlayerName.trim(),
        score: 0,
        misses: 0,
        isEliminated: false,
        history: [],
      },
    ]);
    setNewPlayerName("");
  };

  // プレイヤー削除
  const removePlayer = (id: string) => {
    setPlayers(players.filter((p) => p.id !== id));
  };

  // ゲーム開始
  const startGame = () => {
    if (players.length > 0) {
      setIsGameStarted(true);
    }
  };

  // 得点入力処理
  const handleScore = (points: number) => {
    if (isGameOver) return;

    setPlayers((prev) => {
      const newPlayers = [...prev];
      const player = { ...newPlayers[currentPlayerIndex] };

      player.history = [...player.history, points];

      if (points === 0) {
        player.misses += 1;
        if (player.misses >= 3) {
          player.isEliminated = true;
        }
      } else {
        player.misses = 0;
        player.score += points;

        if (player.score === 50) {
          setIsGameOver(true);
          setWinner(player.name);
        } else if (player.score > 50) {
          player.score = 25; // バースト（50点オーバー）
        }
      }

      newPlayers[currentPlayerIndex] = player;
      return newPlayers;
    });

    // 次のプレイヤーへ（状態更新後に行うため少し遅らせるか、次のレンダリングで処理。ここではシンプルに関数内で計算）
    moveToNextPlayer();
  };

  const moveToNextPlayer = () => {
    setPlayers((currentPlayers) => {
      let nextIndex = (currentPlayerIndex + 1) % currentPlayers.length;
      let loopCount = 0;

      // 失格していない次のプレイヤーを探す
      while (
        currentPlayers[nextIndex].isEliminated &&
        loopCount < currentPlayers.length
      ) {
        nextIndex = (nextIndex + 1) % currentPlayers.length;
        loopCount++;
      }

      // 全員失格の場合
      if (loopCount >= currentPlayers.length) {
        setIsGameOver(true);
        setWinner("なし (全員失格)");
        return currentPlayers;
      }

      setCurrentPlayerIndex(nextIndex);
      return currentPlayers;
    });
  };

  // リセット処理
  const resetGame = () => {
    setPlayers(
      players.map((p) => ({
        ...p,
        score: 0,
        misses: 0,
        isEliminated: false,
        history: [],
      }))
    );
    setCurrentPlayerIndex(0);
    setIsGameOver(false);
    setWinner(null);
    setIsGameStarted(false);
  };

  // --- UI レンダリング ---

  if (!isGameStarted) {
    return (
      <div className="min-h-screen bg-[#F9F9F7] text-stone-800 p-6 flex flex-col items-center justify-center font-sans">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-sm p-8 border border-stone-100">
          <h1 className="text-3xl font-bold text-center mb-8 tracking-wider text-stone-700">MÖLKKY</h1>
          
          <form onSubmit={addPlayer} className="flex gap-2 mb-6">
            <input
              type="text"
              value={newPlayerName}
              onChange={(e) => setNewPlayerName(e.target.value)}
              placeholder="プレイヤー名を入力"
              className="flex-1 px-4 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-stone-400 transition"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-stone-800 text-white font-medium rounded-xl hover:bg-stone-700 transition"
            >
              追加
            </button>
          </form>

          <ul className="space-y-3 mb-8">
            {players.map((player) => (
              <li key={player.id} className="flex justify-between items-center bg-stone-50 px-4 py-3 rounded-xl">
                <span className="font-medium text-stone-600">{player.name}</span>
                <button onClick={() => removePlayer(player.id)} className="text-stone-400 hover:text-red-500 text-sm">
                  削除
                </button>
              </li>
            ))}
          </ul>

          <button
            onClick={startGame}
            disabled={players.length === 0}
            className="w-full py-4 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 disabled:bg-stone-300 disabled:cursor-not-allowed transition shadow-sm"
          >
            ゲームスタート
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9F9F7] text-stone-800 p-4 md:p-8 font-sans">
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* 左側: スコアボード */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-stone-700 mb-6 tracking-wide">SCOREBOARD</h2>
          {players.map((player, index) => {
            const isActive = index === currentPlayerIndex && !isGameOver;
            return (
              <div
                key={player.id}
                className={`p-5 rounded-2xl transition-all duration-300 border ${
                  isActive
                    ? "bg-white border-emerald-500 shadow-md transform scale-[1.02]"
                    : player.isEliminated
                    ? "bg-stone-100 border-stone-200 opacity-60"
                    : "bg-white border-stone-100 shadow-sm"
                }`}
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-lg text-stone-700">
                    {player.name}
                    {player.isEliminated && <span className="ml-2 text-sm text-red-500 font-normal">(失格)</span>}
                  </span>
                  <span className="text-3xl font-black text-emerald-600 tracking-tighter">
                    {player.score}<span className="text-sm font-medium text-stone-400">/50</span>
                  </span>
                </div>
                
                {/* 連続ミスインジケーター */}
                <div className="flex gap-1 mb-3">
                  {[1, 2, 3].map((miss) => (
                    <div
                      key={miss}
                      className={`h-2 w-8 rounded-full ${
                        miss <= player.misses ? "bg-red-400" : "bg-stone-200"
                      }`}
                    />
                  ))}
                </div>

                {/* スコア履歴 */}
                <div className="flex gap-1 flex-wrap">
                  {player.history.map((h, i) => (
                    <span key={i} className="text-xs bg-stone-100 text-stone-500 px-2 py-1 rounded-md">
                      {h === 0 ? "✕" : h}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* 右側: 入力パネル */}
        <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-stone-100 h-fit sticky top-8">
          {isGameOver ? (
            <div className="text-center py-10">
              <h2 className="text-3xl font-black text-emerald-600 mb-2">GAME OVER</h2>
              <p className="text-stone-500 mb-6">Winner</p>
              <p className="text-4xl font-bold text-stone-800 mb-10">{winner}</p>
              <button
                onClick={resetGame}
                className="px-8 py-4 bg-stone-800 text-white font-bold rounded-xl hover:bg-stone-700 transition w-full"
              >
                新しくゲームを始める
              </button>
            </div>
          ) : (
            <>
              <div className="text-center mb-8">
                <p className="text-stone-500 text-sm font-medium mb-1">現在のプレイヤー</p>
                <h3 className="text-3xl font-bold text-stone-800">{players[currentPlayerIndex]?.name}</h3>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-4">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => (
                  <button
                    key={num}
                    onClick={() => handleScore(num)}
                    className="aspect-square bg-stone-50 border border-stone-200 rounded-2xl text-2xl font-bold text-stone-700 hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-700 transition flex items-center justify-center active:scale-95"
                  >
                    {num}
                  </button>
                ))}
              </div>
              
              <button
                onClick={() => handleScore(0)}
                className="w-full py-4 bg-red-50 text-red-500 border border-red-100 font-bold text-lg rounded-2xl hover:bg-red-100 transition active:scale-95"
              >
                ミス (0点)
              </button>
            </>
          )}
        </div>

      </div>
    </div>
  );
}
