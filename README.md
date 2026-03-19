# Solana Auction House API (In-Memory)

Production-style in-memory REST API using Node.js + Express.

## Run

```bash
npm install
npm start
```

Server starts on `http://localhost:3000`.

## Endpoints

- `POST /api/wallets/deposit`
- `GET /api/wallets/:wallet/balance`
- `POST /api/auctions`
- `GET /api/auctions` (returns `{ auctions: [...] }`)
- `GET /api/auctions/:id`
- `POST /api/auctions/:id/bid` (optional body `now`)
- `POST /api/auctions/:id/settle` (optional body `now`)
- `POST /api/auctions/:id/cancel` (optional body `now`)
- `GET /api/auctions/:id/bids` (returns `{ bids: [...] }`)

All errors are returned as:

```json
{ "error": "message" }
```

## Sample curl Requests

### 1) Deposit

```bash
curl -X POST http://localhost:3000/api/wallets/deposit \
  -H 'Content-Type: application/json' \
  -d '{"wallet":"seller1","amount":1000}'
```

```bash
curl -X POST http://localhost:3000/api/wallets/deposit \
  -H 'Content-Type: application/json' \
  -d '{"wallet":"bidder1","amount":700}'
```

### 2) Create auction (ACTIVE example)

```bash
curl -X POST http://localhost:3000/api/auctions \
  -H 'Content-Type: application/json' \
  -d '{
    "seller":"seller1",
    "item":"Genesis NFT",
    "startAt":"2026-03-18T17:00:00Z",
    "endAt":"2026-03-18T18:00:00Z",
    "startingPrice":100,
    "minIncrement":10
  }'
```

### 3) First bid

```bash
curl -X POST http://localhost:3000/api/auctions/<AUCTION_ID>/bid \
  -H 'Content-Type: application/json' \
  -d '{"bidder":"bidder1","amount":100,"now":"2026-03-18T17:30:00Z"}'
```

### 4) Outbid scenario

```bash
curl -X POST http://localhost:3000/api/auctions/<AUCTION_ID>/bid \
  -H 'Content-Type: application/json' \
  -d '{"bidder":"bidder2","amount":110}'
```

### 5) Same bidder raises bid

```bash
curl -X POST http://localhost:3000/api/auctions/<AUCTION_ID>/bid \
  -H 'Content-Type: application/json' \
  -d '{"bidder":"bidder2","amount":130}'
```

### 6) Settle ended auction

```bash
curl -X POST http://localhost:3000/api/auctions/<AUCTION_ID>/settle \
  -H 'Content-Type: application/json' \
  -d '{"now":"2026-03-18T19:00:00Z"}'
```

### 7) Cancel upcoming auction

```bash
curl -X POST http://localhost:3000/api/auctions/<UPCOMING_AUCTION_ID>/cancel \
  -H 'Content-Type: application/json' \
  -d '{"now":"2026-03-18T16:00:00Z"}'
```

### 8) List bids

```bash
curl http://localhost:3000/api/auctions/<AUCTION_ID>/bids
```

### 9) Auction detail with `now` override

```bash
curl 'http://localhost:3000/api/auctions/<AUCTION_ID>?now=2026-03-18T17:30:00Z'
```

### 10) Filter auctions

```bash
curl 'http://localhost:3000/api/auctions?seller=seller1&status=ACTIVE&now=2026-03-18T17:30:00Z'
```

## Notes

- Storage is strictly in-memory and resets on process restart.
- Datetime inputs must be full ISO with timezone (e.g. `2026-03-18T17:30:00Z`).
- Date-only values like `2026-03-20` are rejected.
