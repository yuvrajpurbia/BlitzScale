# BlitzScale Load Testing Suite

Load testing suite for validating BlitzScale's high-concurrency flash sale system.

## Prerequisites

1. **Docker containers running:**
   ```bash
   cd ..
   docker compose up -d
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

## Quick Start

### 1. Setup Test Data

Create a test product with flash sale enabled:

```bash
npm run setup
```

This will output a `TEST_PRODUCT_ID` - copy it for the next steps.

### 2. Set Environment Variable

**Windows:**
```cmd
SET TEST_PRODUCT_ID=<product_id_from_setup>
```

**Unix/Mac:**
```bash
export TEST_PRODUCT_ID=<product_id_from_setup>
```

### 3. Run Tests

```bash
# Smoke test (10 users) - verify setup works
npm run test:smoke

# Ramp-up test (0 → 1000 users)
npm run test:ramp

# Spike test (sudden 5000 user burst)
npm run test:spike

# Stress test (10,000 users) - WARNING: Resource intensive!
npm run test:stress
```

### 4. Verify Results

After running tests, verify no overselling occurred:

```bash
npm run verify
```

### 5. Generate HTML Reports

```bash
npm run report:smoke
npm run report:ramp
npm run report:spike
npm run report:stress
```

Reports will be in the `reports/` directory.

## Test Descriptions

| Test | Users | Duration | Purpose |
|------|-------|----------|---------|
| **Smoke** | 10 | 30s | Verify setup works correctly |
| **Ramp-up** | 0→500/s | 4 min | Test gradual load increase |
| **Spike** | 1000/s burst | 2 min | Simulate flash sale start |
| **Stress** | 10,000/s | 6 min | Find system breaking point |

## Success Criteria

| Metric | Target |
|--------|--------|
| Response Time (P95) | < 200ms |
| Error Rate | < 1% |
| Overselling | **ZERO** |
| Throughput | 1000+ orders/sec |

## Test Scenarios

Each test includes these scenarios with different weights:

1. **Health Check** - Basic API health verification
2. **Browse Products** - GET /api/products listing
3. **View Product** - GET /api/products/:id details
4. **Purchase Flow** - Full registration → purchase flow

## File Structure

```
tests/
├── load/
│   ├── config.yml           # Base Artillery config
│   ├── smoke-test.yml       # 10 users
│   ├── ramp-up-test.yml     # Gradual load
│   ├── spike-test.yml       # Burst traffic
│   ├── stress-test.yml      # 10K users
│   └── helpers/
│       └── functions.js     # Custom JS helpers
├── scripts/
│   ├── setup-test-data.js   # Create test product
│   └── verify-stock.js      # Verify no overselling
├── reports/                 # Test output reports
├── package.json
└── README.md
```

## Troubleshooting

### "No product ID available"
Run `npm run setup` first and set the `TEST_PRODUCT_ID` environment variable.

### "API is not healthy"
Make sure Docker containers are running:
```bash
docker compose up -d
docker compose ps
```

### High error rates
- Check API logs: `docker logs -f blitzscale-api`
- Check system resources (CPU, memory)
- Reduce load in test configuration

### Stock verification fails
Check for:
- Pending orders (queue might be slow)
- Failed orders (check error logs)
- Database connection issues

## Custom Tests

Modify the YAML files to adjust:
- `phases` - Load pattern (duration, arrival rate)
- `scenarios` - User behavior flows
- `ensure` - Performance thresholds
