# BFF Application (Spring Boot + Next.js)

Spring BootバックエンドとNext.jsフロントエンドを統合したBFF（Backend for Frontend）アプリケーションです。

## 構成

- **バックエンド**: Spring Boot 3.2.0 (Java 17)
- **フロントエンド**: Next.js 14 (TypeScript)
- **コンテナ**: Docker Compose

## プロジェクト構造

```
.
├── backend/          # Spring Boot バックエンド
│   ├── src/
│   ├── pom.xml
│   └── Dockerfile
├── frontend/         # Next.js フロントエンド
│   ├── app/
│   ├── package.json
│   └── Dockerfile
└── docker-compose.yml
```

## セットアップと実行

### Docker Composeを使用した実行

```bash
# すべてのサービスをビルドして起動
docker-compose up --build

# バックグラウンドで実行
docker-compose up -d --build

# ログの確認
docker-compose logs -f

# 停止
docker-compose down
```

### アクセス

- **フロントエンド**: http://localhost:3000
- **バックエンドAPI**: http://localhost:8082/api/message
- **BFFエンドポイント**: http://localhost:3000/api/bff/message

## API仕様

### バックエンドAPI

**GET** `/api/message`

レスポンス:
```json
{
  "message": "Hello from Spring Boot Backend!",
  "japaneseMessage": "このメッセージはSpring Bootバックエンドから返されています。"
}
```

### BFFエンドポイント

**GET** `/api/bff/message`

フロントエンドからバックエンドAPIを呼び出すBFFエンドポイントです。

## 開発

### バックエンドのローカル開発

```bash
cd backend
mvn spring-boot:run
```

### フロントエンドのローカル開発

```bash
cd frontend
npm install
npm run dev
```

ローカル開発時は、`frontend/app/api/bff/message/route.ts`の`BACKEND_URL`を`http://localhost:8082`に変更してください。

## 技術スタック

- **バックエンド**
  - Spring Boot 3.2.0
  - Java 17
  - Maven

- **フロントエンド**
  - Next.js 14
  - TypeScript
  - React 18

- **インフラ**
  - Docker
  - Docker Compose

