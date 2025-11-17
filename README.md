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

## AWS ECS + ALB構成でのゲートウェイ

### ALBを挟んだ場合のネットワーク構成

フロントエンドとバックエンドの前にALB（Application Load Balancer）を配置した場合の構成：

```
┌─────────────────────────────────────────────────────────┐
│  Internet                                                │
└──────────────────┬──────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────┐
│  Internet Gateway (IGW)                                  │
│  Gateway: VPCのルートテーブルで定義                      │
└──────────────────┬──────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────┐
│  VPC (例: 10.0.0.0/16)                                  │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Public Subnet (10.0.1.0/24)                     │  │
│  │  Route Table: 0.0.0.0/0 → IGW                    │  │
│  │                                                  │  │
│  │  ┌──────────────────────────────────────────┐   │  │
│  │  │  Application Load Balancer (ALB)         │   │  │
│  │  │  ENI: 10.0.1.10, 10.0.1.11 (複数AZ)      │   │  │
│  │  │                                          │   │  │
│  │  │  Listener: 443 (HTTPS)                   │   │  │
│  │  │  Listener: 80 (HTTP → 443 redirect)       │   │  │
│  │  │                                          │   │  │
│  │  │  ┌──────────────┐  ┌──────────────┐     │   │  │
│  │  │  │ Target Group │  │ Target Group │     │   │  │
│  │  │  │ Frontend     │  │ Backend      │     │   │  │
│  │  │  │ (Path: /)    │  │ (Path: /api) │     │   │  │
│  │  │  └──────┬───────┘  └──────┬───────┘     │   │  │
│  │  └─────────┼──────────────────┼────────────┘   │  │
│  │            │                  │                 │  │
│  └────────────┼──────────────────┼─────────────────┘  │
│               │                  │                    │
│               ▼                  ▼                    │
│  ┌──────────────────────────────────────────────────┐ │
│  │  Private Subnet (10.0.2.0/24)                    │ │
│  │  Route Table: 0.0.0.0/0 → NAT Gateway           │ │
│  │  Gateway: NAT Gateway (10.0.2.1)                 │ │
│  │                                                  │ │
│  │  ┌──────────────┐        ┌──────────────┐        │ │
│  │  │ ECS Service  │        │ ECS Service  │        │ │
│  │  │ Frontend     │        │ Backend      │        │ │
│  │  │              │        │              │        │ │
│  │  │ ENI:         │        │ ENI:         │        │ │
│  │  │ 10.0.2.10    │        │ 10.0.2.20    │        │ │
│  │  │ 10.0.2.11    │        │ 10.0.2.21    │        │ │
│  │  │ (複数タスク)  │        │ (複数タスク)  │        │ │
│  │  └──────────────┘        └──────────────┘        │ │
│  └──────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### ALB構成でのゲートウェイ

#### 1. **ALB（パブリックサブネット）**
- **ゲートウェイ**: Internet Gateway (IGW)
- **ルートテーブル**: `0.0.0.0/0 → igw-xxxxx`
- **役割**: インターネットからのリクエストを受信

#### 2. **ECSタスク（プライベートサブネット）**
- **ゲートウェイ**: NAT Gateway
- **ルートテーブル**: `0.0.0.0/0 → nat-xxxxx`
- **役割**: インターネットへのアウトバウンド通信（パッケージダウンロードなど）

#### 3. **ALB → ECSタスク間の通信**
- **ゲートウェイ**: 不要（同一VPC内の通信）
- **通信方法**: プライベートサブネット内で直接通信
- **セキュリティグループ**: ALBのSGからECSタスクのSGへの通信を許可

### ルーティングの流れ

```
1. ブラウザ → https://app.example.com
   ↓
2. Internet Gateway (IGW)
   ↓
3. ALB (パブリックサブネット: 10.0.1.10)
   - パスベースルーティング:
     * / → Frontend Target Group
     * /api/* → Backend Target Group
   ↓
4. ECSタスク (プライベートサブネット: 10.0.2.10)
   - ALBから直接プライベートサブネット内のタスクにルーティング
   - ゲートウェイを経由しない（同一VPC内）
```

### フロントエンドからバックエンドへの通信

ALBを挟んだ場合、フロントエンドからバックエンドへの通信方法：

#### **方法1: ALB経由（推奨）**
```
フロントエンド → ALB (10.0.1.10) → バックエンドタスク
```
- メリット: ロードバランシング、ヘルスチェック、SSL終端
- 設定: フロントエンドの環境変数で `BACKEND_URL=https://api.example.com`

#### **方法2: Service Discovery経由**
```
フロントエンド → backend.bff.local → バックエンドタスク
```
- メリット: ALBを経由せず直接通信、低レイテンシ
- 設定: ECS Service Discoveryを使用

#### **方法3: 直接IP（非推奨）**
```
フロントエンド → 10.0.2.20:8080 → バックエンドタスク
```
- デメリット: IPアドレスが変わる可能性、ロードバランシング不可

### セキュリティグループの設定例

```yaml
# ALBのセキュリティグループ
ALB-SG:
  Inbound:
    - Port: 443, Source: 0.0.0.0/0 (HTTPS)
    - Port: 80, Source: 0.0.0.0/0 (HTTP)
  Outbound:
    - Port: 3000, Destination: Frontend-ECS-SG
    - Port: 8080, Destination: Backend-ECS-SG

# フロントエンドECSタスクのセキュリティグループ
Frontend-ECS-SG:
  Inbound:
    - Port: 3000, Source: ALB-SG
  Outbound:
    - Port: 443, Destination: 0.0.0.0/0 (外部API呼び出し)
    - Port: 8080, Destination: Backend-ECS-SG (バックエンド直接通信の場合)

# バックエンドECSタスクのセキュリティグループ
Backend-ECS-SG:
  Inbound:
    - Port: 8080, Source: ALB-SG
    - Port: 8080, Source: Frontend-ECS-SG (直接通信の場合)
  Outbound:
    - Port: 443, Destination: 0.0.0.0/0 (外部API呼び出し)
```

### Docker Composeとの比較

| 項目 | Docker Compose | AWS ECS + ALB |
|------|---------------|---------------|
| ゲートウェイ | Dockerブリッジ (172.20.0.1) | IGW (ALB用) / NAT Gateway (ECS用) |
| エントリーポイント | localhost:3000 | ALB (パブリック) |
| コンテナ間通信 | コンテナ名 (backend:8080) | ALB経由 または Service Discovery |
| ロードバランシング | なし | ALBが自動的に実施 |
| SSL/TLS | なし | ALBでSSL終端 |

### まとめ

ALBを挟んだ場合：
- **ALB**: Internet Gatewayがゲートウェイ（パブリックサブネット）
- **ECSタスク**: NAT Gatewayがゲートウェイ（プライベートサブネット）
- **ALB ↔ ECS**: ゲートウェイ不要（同一VPC内の直接通信）
- **フロントエンド → バックエンド**: ALB経由またはService Discoveryを使用
- **セキュリティ**: セキュリティグループで通信を制御
