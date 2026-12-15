# Discord Voice Real-World Experiment Plan

**Status:** 📋 Ready to Execute  
**Date:** 2026-12-15  
**Merged PR:** #10 (Documentation)

---

## 🎯 Objective

Validate the **80% cost savings** prediction with real Discord voice sessions over 24 hours, comparing:

- **Cold sessions** (no cache) = baseline cost
- **Warm sessions** (with cache) = optimized cost

**Expected Result:** Confirm $3-5 monthly savings per user

---

## 📊 Measurement Goals

| Metric               | Target      | Method                      |
| -------------------- | ----------- | --------------------------- |
| **Cache Hit %**      | >90%        | Monitor `/usage`            |
| **Cost Reduction**   | 75-85%      | Compare warm vs cold        |
| **Session Duration** | 24h minimum | Thread binding              |
| **Interactions**     | 50+         | Natural voice conversations |

---

## 🔧 Setup Checklist

### Phase 1: Configuration (1h)

- [ ] Get Discord Bot Token
- [ ] Get ElevenLabs API Key
- [ ] Create `.env.local` (DO NOT COMMIT)
- [ ] Copy `discord-voice-caching-strategy.md` config to `openclaw.json`
- [ ] Enable `cacheRetention: "long"`
- [ ] Enable `contextPruning.mode: "cache-ttl"`

### Phase 2: Discord Setup (30m)

- [ ] Create test Discord server
- [ ] Create voice channel
- [ ] Invite bot with correct permissions
- [ ] Enable Message Content Intent in Discord Developer Portal
- [ ] Run `/vc join channel:<ID>`

### Phase 3: Testing (24h+)

- [ ] Start cold session (no prior cache)
- [ ] Record initial `/usage` state
- [ ] Conduct 5-10 voice interactions
- [ ] Record intermediate `/usage` states at:
  - [ ] After 1st interaction (cold)
  - [ ] After 5th interaction (warming)
  - [ ] After 24h (warm)
- [ ] Collect screenshots/logs

### Phase 4: Analysis (2h)

- [ ] Compare token counts (input, output, cache-read, cache-write)
- [ ] Calculate actual cost per interaction
- [ ] Compare to baseline (no cache)
- [ ] Document findings in PR

---

## 📱 Discord Voice Commands

```bash
# Join voice channel
/vc join channel:<CHANNEL_ID>

# Check status
/vc status

# Leave channel
/vc leave

# Monitor usage
/usage full
```

---

## 🔐 Security Checklist

- [ ] `.env.local` in `.gitignore` ✓
- [ ] Never commit API keys
- [ ] Use environment variables only
- [ ] Delete `.env.local` after experiment
- [ ] Rotate tokens if exposed

---

## 📈 Expected Data

### Cold Session (Hour 0)

```
Вартість: $0.XX (baseline, no cache)
Cache-read: 0 tokens
Cache-write: X,XXX tokens
```

### Warm Session (Hour 24)

```
Вартість: $0.XX (optimized, with cache)
Cache-read: X,XXX,XXX tokens  ← Should be 90%+ of input
Cache-write: X,XXX tokens
Reduction: XX% ✓
```

---

## 🎬 Timeline

| When          | What                   | Owner |
| ------------- | ---------------------- | ----- |
| **Dec 15**    | Prep environment       | 👤 Me |
| **Dec 15-16** | 24h voice session      | 👤 Me |
| **Dec 16**    | Collect data & analyze | 👤 Me |
| **Dec 16-17** | Write results PR       | 👤 Me |
| **Dec 17**    | Merge to main          | 👤 Me |

---

## 📝 Results PR Template

```markdown
## Discord Voice Real-World Results

### Measurement Period

- Duration: 24 hours
- Interactions: 50+
- Model: Haiku 4.5
- Configuration: cacheRetention="long"

### Results

- **Cost without cache:** $X.XX
- **Cost with cache:** $X.XX
- **Savings:** XX%
- **Cache hit rate:** XX%

### Key Findings

1. ...
2. ...
3. ...

### Validation

- [ ] Baseline (cold) session measured
- [ ] Warm session (24h) measured
- [ ] Data consistent with projections
- [ ] Ready for production

### Next: Production Rollout

- [ ] Update default config in main
- [ ] Add monitoring/alerts
- [ ] Document for users
```

---

## 🚀 Success Criteria

✅ **DONE:**

- Merge documentation to main
- Create measurement framework
- Validate cache with real session (98% hit)

⏳ **TODO (This Experiment):**

- Real Discord voice 24h session
- Cold vs warm cost comparison
- Production-ready config

---

## 🔗 Related Files

- `/discord-voice-caching-strategy.md` — Full implementation guide
- `/measurement-results-analysis.md` — Cost projections
- `/usage-measurement-protocol.md` — Measurement framework

---

**Next Step:** Run experiment & collect data 🎙️
