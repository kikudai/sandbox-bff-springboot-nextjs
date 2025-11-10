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

## アクセスフロー

### ネットワーク構成図

```
┌─────────────────────────────────────────────────────────┐
│  ローカルPC（ブラウザ）                                   │
│                                                         │
│  ブラウザ → http://localhost:3000  (フロントエンド)       │
│  ブラウザ → http://localhost:8082  (バックエンド直接)      │
└──────────────────┬──────────────────────────────────────┘
                   │
                   │ ポートマッピング
                   │ localhost:3000 → 172.20.0.3:3000
                   │ localhost:8082 → 172.20.0.2:8080
                   ▼
┌─────────────────────────────────────────────────────────┐
│  Docker Host (ホストマシン)                              │
│                                                         │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Docker Network: bff-network                      │   │
│  │  Subnet: 172.20.0.0/16 (自動割り当て)              │   │
│  │  Gateway: 172.20.0.1  ← コンテナからホスト/外部へ  │   │
│  │                                                  │   │
│  │  ┌──────────────┐        ┌──────────────┐        │   │
│  │  │ bff-frontend │        │ bff-backend │         │   │
│  │  │ 172.20.0.3   │◄──────►│ 172.20.0.2   │        │   │
│  │  │ :3000        │        │ :8080        │        │   │
│  │  │ (自動割り当て)│        │ (自動割り当て)│        │   │
│  │  └──────────────┘        └──────────────┘        │   │
│  │         │                        │                │   │
│  │         └────────┬───────────────┘                │   │
│  │                  │                                │   │
│  │                  ▼                                │   │
│  │           コンテナ名で通信                          │   │
│  │           backend:8080 → 172.20.0.2:8080          │   │
│  │           (Docker内部DNSで自動解決)              │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### IPアドレスの自動割り当て

Docker Composeは、コンテナ起動時にIPアドレスを自動で割り当てます：

- **サブネット**: `172.20.0.0/16`（172.20.0.1 ～ 172.20.255.254）
- **ゲートウェイ**: `172.20.0.1`（自動で最初のIP）
- **コンテナIP**: `172.20.0.2`、`172.20.0.3`...（順番に自動割り当て）

**重要**: IPアドレスは再起動時に変わる可能性があるため、コンテナ名（`backend`、`frontend`）で通信することを推奨します。

### IPアドレス確認コマンド

```bash
# ネットワーク情報と全コンテナのIPを確認
docker network inspect sandbox-bff-springboot-nextjs_bff-network

# 個別のコンテナIPを確認
docker inspect bff-backend --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}'
docker inspect bff-frontend --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}'

# すべてのコンテナのIPを一覧表示
docker compose ps -q | xargs -I {} docker inspect --format '{{.Name}} - {{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' {}

# コンテナ名で解決されるIPを確認（コンテナ内から）
docker compose exec frontend nslookup backend
```

### IPアドレスの関係

1. **172.20.0.1 (ゲートウェイ)**
   - コンテナからホストマシンへの接続ポイント
   - コンテナがインターネットにアクセスする際のデフォルトゲートウェイ

2. **172.20.0.2 (bff-backend)**
   - バックエンドコンテナのIPアドレス
   - コンテナ名 `backend` で解決される

3. **172.20.0.3 (bff-frontend)**
   - フロントエンドコンテナのIPアドレス
   - コンテナ名 `frontend` で解決される

4. **コンテナ間通信**
   - コンテナ名（`backend:8080`）を使用すると、Docker内部DNSが自動的にIPアドレスに解決
   - IPアドレスが変わっても、コンテナ名で通信していれば影響を受けない
