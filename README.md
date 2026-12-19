# TSUMIKI

## 本と、少しずつ仲良くなる読書記録アプリ

TSUMIKI は、読みたい本・読んでいる本・読み終えた本を一冊ずつ記録できる読書管理アプリです。
「積読」を悪いものとして扱うのではなく、これから読みたい本の積み重ねとして楽しめるように作っています。

## 概要

本のタイトル、著者、状態、ひとことメモを登録し、自分の読書状況を一覧で確認できます。
本の状態は「購入候補」「積読」「読書中」「読了」の4種類に分けられます。
読了した本は本棚のように表示され、まだ読んでいない本や購入候補の本とは別に振り返れます。

## 背景・制作理由

買ったまま読めていない本が増えると、何を持っているのか、次に何を読みたいのかが分かりにくくなります。
そこで、読書の進み具合を気軽に残し、「まだ読めていない」ことも含めて自分のペースを確認できるアプリを制作しました。

## 想定ユーザーと解決したい課題

### 想定ユーザー

- 本をよく買うが、読む順番を決めきれない人
- 積読・読書中・読了の本をまとめて管理したい人
- 読んだ本を簡単に振り返りたい人

### 解決したい課題

- 手元にある本の状態が分からなくなる
- 購入候補の本を後から思い出せない
- 読了した本と、これから読む本が混ざってしまう

## 主な機能

- 本の登録（タイトル、著者、状態、ひとことメモ）
- 本の一覧取得・状態変更・削除
- 本の状態管理（購入候補 / 積読 / 読書中 / 読了）
- 「積読・読書中」「読了」「購入候補」の冊数表示
- 積読・読書中の本をカード形式で表示
- 読了した本を本棚形式で表示
- 購入候補の本を一覧表示し、積読へ移動
- バックエンドに接続できない場合のエラーメッセージ表示

## 工夫した点・実装で難しかった点

### 状態ごとに表示場所を分けた

本を一つの一覧にまとめるだけでなく、積読・読了・購入候補をそれぞれ別のセクションに分けました。
現在の読書状況と、これから読みたい本を画面上で見分けやすくしています。

### フロントエンドとバックエンドをREST APIで接続した

React 側から `GET`・`POST`・`PUT`・`DELETE` の API を呼び出し、データの保存は Spring Boot 側で行っています。
画面を再読み込みしてもデータを保持できるように、Spring Data JPA 経由で MySQL に保存する構成にしました。

### 状態変更後の表示を最新データにそろえた

本の状態を変更した後や本を追加・削除した後に一覧を再取得しています。
そのため、積読・読了・購入候補の冊数と各セクションの内容がずれにくい作りになっています。

## 使用技術

### フロントエンド

- React 19
- Vite 8
- JavaScript
- HTML / CSS

### バックエンド

- Java 21
- Spring Boot 4
- Spring Web MVC
- Spring Data JPA
- Spring Boot Validation Starter（依存関係として導入）
- Maven

### データベース

- MySQL

## ER図

現時点では、1冊の本を管理する `books` テーブルのみを使用しています。
ユーザー管理や複数テーブル間のリレーションは、現在の実装には含まれていません。

```mermaid
erDiagram
    BOOKS {
        BIGINT id PK
        VARCHAR title "タイトル"
        VARCHAR author "著者"
        VARCHAR status "状態"
        DATE purchaseDate "購入日"
        DATE completedDate "読了日"
        TEXT memo "メモ"
    }
```

`status` には、画面上で `CANDIDATE`、`UNREAD`、`READING`、`COMPLETED` のいずれかを保存します。

## ローカルでの起動方法

### 必要なもの

- Java 21
- MySQL
- Node.js / npm

### 1. リポジトリを取得

```bash
git clone https://github.com/tyamu-a/tsumiki.git
cd tsumiki
```

### 2. MySQL のデータベースを作成

MySQL を起動し、`tsumiki` という名前のデータベースを作成します。

```sql
CREATE DATABASE tsumiki;
```

### 3. バックエンドの接続設定

`src/main/resources/application.example.properties` を同じ場所に `application.properties` という名前でコピーし、MySQL のユーザー名とパスワードを設定します。

```bash
cp src/main/resources/application.example.properties \
   src/main/resources/application.properties
```

`application.properties` の次の項目を自分の環境に合わせて変更してください。

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/tsumiki
spring.datasource.username=YOUR_DB_USERNAME
spring.datasource.password=YOUR_DB_PASSWORD
```

`spring.jpa.hibernate.ddl-auto=update` により、アプリ起動時にエンティティをもとにテーブルが作成・更新されます。

### 4. バックエンドを起動

リポジトリのルートで実行します。

```bash
./mvnw spring-boot:run
```

バックエンドは `http://localhost:8080` で起動します。

### 5. フロントエンドを起動

別のターミナルで `frontend` ディレクトリに移動します。

```bash
cd frontend
npm install
npm run dev
```

表示された URL（通常は `http://localhost:5173`）をブラウザで開いてください。
フロントエンドは `http://localhost:8080/api/books` に接続します。

### 確認用コマンド

フロントエンドのビルドと Lint は、`frontend` ディレクトリで実行できます。

```bash
npm run build
npm run lint
```

バックエンドのテストは、リポジトリのルートで実行できます。

./mvnw test

## デモ画面

### トップ画面

![TSUMIKIのトップ画面](docs/screenshots/home.png)

### 積読・読書中の本と読了した本棚

未読・読書中の本を管理し、読み終えた本を本棚に並べて記録できます。

![積読・読書中の本と読了した本棚](docs/screenshots/bookshelf.png)

### 気になる本と登録フォーム

これから読みたい本を候補として保存し、タイトルや著者などを入力して本を登録できます。

![気になる本と登録フォーム](docs/screenshots/candidates-form.png)

| 画面               | スクリーンショット |
| ------------------ | ------------------ |
| 本の一覧・積読の山 | 準備中             |
| 読了した本棚       | 準備中             |
| 本の登録フォーム   | 準備中             |

## アプリURL

現在はローカル環境で動作確認する段階で、まだデプロイしていません。

- 公開URL：未デプロイ
- ローカルURL：`http://localhost:5173`

## APIの概要

| メソッド | パス              | 内容                 |
| -------- | ----------------- | -------------------- |
| GET      | `/api/books`      | 本を全件取得         |
| POST     | `/api/books`      | 本を追加             |
| PUT      | `/api/books/{id}` | 本の情報・状態を更新 |
| DELETE   | `/api/books/{id}` | 本を削除             |

## 今後追加したい機能

- ユーザーごとの本棚
- 本の検索・絞り込み
- 表紙画像の登録
- 読了日や購入日の入力画面
- オンライン環境へのデプロイ
