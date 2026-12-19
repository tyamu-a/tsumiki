import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:8080/api/books";

function App() {
  const [books, setBooks] = useState([]);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [status, setStatus] = useState("UNREAD");
  const [memo, setMemo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchBooks() {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("本の読み込みに失敗しました");
      setBooks(await response.json());
      setError("");
    } catch {
      setError(
        "サーバーに接続できないよ。Javaのアプリが起動しているか確認してね。",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // 初回表示時にAPIから本のデータを取得する
    // データ取得に伴う状態更新のため、このルールを適用しない
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchBooks();
  }, []);

  async function addBook(event) {
    event.preventDefault();
    if (!title.trim()) return;

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, author, status, memo }),
      });
      if (!response.ok) throw new Error();
      setTitle("");
      setAuthor("");
      setMemo("");
      setStatus("UNREAD");
      await fetchBooks();
    } catch {
      setError("本を追加できなかったよ。もう一度試してね。");
    }
  }

  async function updateStatus(book, nextStatus) {
    try {
      const response = await fetch(`${API_URL}/${book.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...book, status: nextStatus }),
      });
      if (!response.ok) throw new Error();
      await fetchBooks();
    } catch {
      setError("状態を更新できなかったよ。");
    }
  }

  async function deleteBook(id) {
    if (!window.confirm("この本を削除する？")) return;
    try {
      const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error();
      await fetchBooks();
    } catch {
      setError("本を削除できなかったよ。");
    }
  }

  const unreadBooks = books.filter((book) =>
    ["UNREAD", "READING"].includes(book.status),
  );
  const completedBooks = books.filter((book) => book.status === "COMPLETED");
  const candidateBooks = books.filter((book) => book.status === "CANDIDATE");

  return (
    <main className="app">
      <header className="header">
        <a className="brand" href="#">
          TSUMIKI<span>.</span>
        </a>
        <span className="header-note">本と、少しずつ仲良くなる。</span>
      </header>

      <section className="welcome">
        <span className="welcome-star star-one" aria-hidden="true">
          ✧
        </span>
        <span className="welcome-star star-two" aria-hidden="true">
          ⋆
        </span>
        <span className="welcome-star star-three" aria-hidden="true">
          ✦
        </span>
        <span className="welcome-star star-four" aria-hidden="true">
          ·
        </span>
        <span className="welcome-moon" aria-hidden="true">
          ☾
        </span>
        <p className="eyebrow">MY LITTLE LIBRARY</p>
        <h1>
          読みたい気持ちも、
          <br />
          積み重ねていこう。
        </h1>
        <p className="welcome-text">
          まだ読んでいない本も、読み終えた本も。
          <br />
          日々の読書の記録を、ここに。
        </p>
        <div className="stats">
          <div>
            <strong>{unreadBooks.length}</strong>
            <span>積読・読書中</span>
          </div>
          <div>
            <strong>{completedBooks.length}</strong>
            <span>読了</span>
          </div>
          <div>
            <strong>{candidateBooks.length}</strong>
            <span>気になる</span>
          </div>
        </div>
      </section>

      {error && <p className="error">{error}</p>}

      <section className="section pile-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR BOOK PILE</p>
            <h2>積読の山</h2>
          </div>
          <span className="count">{unreadBooks.length} BOOKS</span>
        </div>

        {loading ? (
          <p className="empty">本を読み込んでいるよ...</p>
        ) : unreadBooks.length === 0 ? (
          <p className="empty">ここはまだ空っぽ。最初の一冊を積んでみよう。</p>
        ) : (
          <div className="pile-layout">
            <div className="pile-details">
              <p className="pile-list-title">積んでいる本</p>
              <ul className="pile-book-list">
                {unreadBooks.map((book) => (
                  <li key={book.id} className="pile-book-item">
                    <div className="pile-book-description">
                      <strong>{book.title}</strong>
                      <span>{book.author || "著者未登録"}</span>
                    </div>

                    <div className="pile-book-actions">
                      <select
                        aria-label={`${book.title}の状態`}
                        value={book.status}
                        onChange={(e) => updateStatus(book, e.target.value)}
                      >
                        <option value="UNREAD">積読</option>
                        <option value="READING">読書中</option>
                        <option value="COMPLETED">読了</option>
                        <option value="CANDIDATE">気になる</option>
                      </select>
                      <button
                        className="delete-button"
                        onClick={() => deleteBook(book.id)}
                      >
                        削除
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pile-tower-area">
              <div className="pile-tower">
                {unreadBooks.map((book, index) => (
                  <div
                    className={`pile-brick pile-brick-${index % 5}`}
                    key={book.id}
                    title={`${book.title}${book.author ? ` / ${book.author}` : ""}`}
                  >
                    <span>{book.title}</span>
                  </div>
                ))}
              </div>
              <div className="pile-tower-base" />
            </div>
          </div>
        )}
      </section>

      <section className="section shelf-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">LITTLE BOOKSHELF</p>
            <h2>読了した本棚</h2>
          </div>
          <span className="count">{completedBooks.length} BOOKS</span>
        </div>
        {completedBooks.length === 0 ? (
          <p className="empty">読み終えた本は、ここに並んでいくよ。</p>
        ) : (
          <div className="shelf">
            {completedBooks.map((book, index) => (
              <div
                className={`spine spine-${index % 5}`}
                key={book.id}
                title={`${book.title}${book.author ? ` / ${book.author}` : ""}`}
              >
                <span>{book.title}</span>
              </div>
            ))}
          </div>
        )}
        {completedBooks.map((book) => (
          <div className="completed-row" key={book.id}>
            <div>
              <strong>{book.title}</strong>
              <span>{book.author || "著者未登録"}</span>
            </div>
            <div className="book-actions">
              <select
                aria-label={`${book.title}の状態`}
                value={book.status}
                onChange={(e) => updateStatus(book, e.target.value)}
              >
                <option value="UNREAD">積読</option>
                <option value="READING">読書中</option>
                <option value="COMPLETED">読了</option>
                <option value="CANDIDATE">気になる</option>
              </select>
              <button
                className="delete-button"
                onClick={() => deleteBook(book.id)}
              >
                削除
              </button>
            </div>
          </div>
        ))}
      </section>

      <section className="section candidate-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ON MY WISHLIST</p>
            <h2>いつか読みたい本</h2>
          </div>
          <span className="count">{candidateBooks.length} BOOKS</span>
        </div>
        {candidateBooks.length === 0 ? (
          <p className="empty">気になる本を、忘れないうちにメモ。</p>
        ) : (
          <ul className="candidate-list">
            {candidateBooks.map((book) => (
              <li key={book.id}>
                <div>
                  <strong>{book.title}</strong>
                  <span>{book.author || "著者未登録"}</span>
                </div>
                <div className="book-actions">
                  <button onClick={() => updateStatus(book, "UNREAD")}>
                    積読に追加
                  </button>
                  <button
                    className="delete-button"
                    onClick={() => deleteBook(book.id)}
                  >
                    削除
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="section add-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ADD A BOOK</p>
            <h2>新しい本を積む</h2>
          </div>
        </div>
        <form className="book-form" onSubmit={addBook}>
          <label>
            <div className="label-heading">
              <span>本のタイトル</span>
              <span className="required-badge">必須</span>
            </div>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="タイトルを入力"
            />
          </label>
          <label>
            著者
            <input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="著者名（任意）"
            />
          </label>
          <label>
            状態
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="UNREAD">積読</option>
              <option value="READING">読書中</option>
              <option value="COMPLETED">読了</option>
              <option value="CANDIDATE">購入候補</option>
            </select>
          </label>
          <label>
            ひとことメモ
            <textarea
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="読んでみたい理由、感想"
              rows="3"
            />
          </label>
          <button className="add-button" type="submit">
            本を追加する <span>＋</span>
          </button>
        </form>
      </section>

      <footer>TSUMIKI · 一冊ずつ、自分のペースで。</footer>
    </main>
  );
}

export default App;
