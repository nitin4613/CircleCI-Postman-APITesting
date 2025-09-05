# CircleCI Automatic Flaky Test Detection Demo

**🎯 Showcase CircleCI's Built-in Test Insights and Flaky Test Detection Capabilities**

This repository demonstrates how CircleCI automatically identifies and helps resolve flaky tests without requiring custom detection scripts. The demo showcases CircleCI's Test Insights feature and its powerful flaky test detection capabilities.

## 🌟 What This Demo Shows

### CircleCI's Built-in Flaky Test Detection Features:
- ✅ **Automatic Detection**: No custom scripts needed - built into CircleCI platform
- ✅ **14-Day Analysis Window**: Comprehensive historical analysis of test patterns  
- ✅ **Visual Dashboard**: Test Insights tab with flaky test indicators
- ✅ **API Integration**: Programmatic access to flaky test data
- ✅ **Performance Metrics**: Identification of slowest and most failed tests
- ✅ **Intelligent Retries**: Automatic retry capabilities for known flaky tests

### Key Benefits:
- **4,000+ flaky tests** identified daily across CircleCI platform
- **2,000+ hours saved** daily by eliminating flaky test waste  
- **30 minutes average** time saved per avoided failed workflow

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- Git repository connected to CircleCI
- CircleCI API token (optional, demo works without it)

### Run the Complete Demo
```bash
# Clone and setup
git clone <this-repo>
cd circleci-flaky-test-demo

# Run the full demo
./demo/run-demo.sh

# Or run abbreviated version
./demo/run-demo.sh --quick
```

### Test CircleCI Integration
1. Push this repo to your CircleCI-connected repository
2. Trigger the `circleci-test-insights-demo` workflow
3. View Test Insights tab in CircleCI dashboard
4. Watch flaky tests get automatically identified

## 📋 Demo Structure

### Test Suites Included

#### 🔬 Flaky Test Simulations (`tests/flaky-tests-simulation/`)
Intentionally flaky tests that demonstrate common real-world patterns:

- **`intermittent-failure.test.js`**: Random failures (30% rate)
  - Database connection timeouts
  - Race conditions 
  - Resource constraints
  - System load dependencies

- **`timing-sensitive.test.js`**: Timing-related flakiness
  - Strict timing expectations
  - Async operation race conditions
  - Timer precision issues
  - Event ordering problems

- **`network-dependent.test.js`**: Network-related flakiness  
  - External API dependencies
  - DNS resolution issues
  - Rate limiting and throttling
  - SSL handshake problems
  - CDN reliability issues

#### ✅ Stable Test Suites
- **`tests/unit-tests/`**: Consistently passing unit tests
- **`tests/api-tests/`**: API health checks (may have network-related flakiness)
- **`tests/integration-tests/`**: End-to-end workflow tests

## ⚙️ CircleCI Configuration

The `.circleci/config.yml` includes specialized workflows:

### `circleci-test-insights-demo` Workflow
- Runs multiple test iterations to generate data
- Feeds results to CircleCI's Test Insights
- Demonstrates API integration
- Shows intelligent test retry capabilities

### `nightly-stability-check` Workflow
- Scheduled nightly runs (2 AM daily)
- Long-term stability trend analysis
- 10 iterations for comprehensive data

## 📊 CircleCI Test Insights Integration

### How CircleCI Identifies Flaky Tests

1. **Continuous Monitoring**: Analyzes all test results across commits
2. **Pattern Recognition**: Identifies tests that both pass and fail on the same commit
3. **14-Day Rolling Window**: Comprehensive historical analysis
4. **Automatic Flagging**: Labels flaky tests in the dashboard
5. **API Access**: Programmatic integration capabilities

### Test Insights Dashboard Features

- **Flaky Test Identification**: Clearly marked "FLAKY" tests
- **Performance Metrics**: Slowest and most failed tests
- **Trend Analysis**: Historical patterns and failure rates
- **Failure Details**: Error messages and timing data

## 🛠️ API Integration Examples

### Accessing Test Insights Data

```javascript
// Example: Get flaky tests via CircleCI API
const response = await axios.get(
  `https://circleci.com/api/v1.1/project/${projectSlug}/insights/tests`,
  {
    headers: { 'Circle-Token': apiToken },
    params: { branch: 'main', 'workflow-name': 'test-workflow' }
  }
);

// Filter flaky tests
const flakyTests = response.data.tests.filter(test => test.flaky === true);
```

### Integration Script
Run the included API demo:
```bash
node scripts/circleci-test-insights-demo.js
```

## 🎭 Running the Demo

### Local Demo Mode
```bash
# Run all test suites locally
npm run test:all

# Run specific suites
npm run test:flaky      # Flaky test simulations
npm run test:unit       # Stable unit tests  
npm run test:api        # API health checks
npm run test:integration # Integration tests

# Run CircleCI API integration demo
npm run demo
```

### CircleCI Environment
1. **Push to Repository**: Connected to your CircleCI project
2. **Trigger Workflows**: Use CircleCI dashboard or API
3. **Monitor Test Insights**: Check the Test Insights tab
4. **Review Flaky Tests**: Automatically identified and flagged

## 📈 Demo Results

After running the demo, you'll see:

### Generated Reports
- `test-insights-demo/README.md`: Comprehensive analysis report
- `test-insights-demo/circleci-insights-report.json`: API data and metrics

### CircleCI Dashboard
- Test Insights tab showing flaky test detection
- Performance metrics and trend analysis
- Failure patterns and recommendations

## 💡 Key Takeaways

### For Development Teams:
- **No Setup Required**: Works immediately with existing CircleCI projects
- **Historical Analysis**: 14-day rolling window provides comprehensive insights
- **Team Visibility**: Shared dashboard for collaborative test improvement
- **Actionable Insights**: Clear identification of problematic tests

### For DevOps/Platform Teams:
- **API Integration**: Programmatic access for custom tooling
- **Workflow Optimization**: Intelligent retry and isolation capabilities
- **Cost Savings**: Significant time savings by eliminating flaky test waste
- **Scalable Solution**: Works across multiple projects and teams

### ROI & Business Value:
- **Immediate Impact**: Start seeing flaky tests identified within days
- **Developer Productivity**: Less time debugging intermittent failures
- **CI/CD Reliability**: More predictable build pipelines
- **Quality Improvement**: Focus testing efforts on real issues vs. flaky tests

## 🔧 Advanced Usage

### Custom Test Result Processing
```yaml
# .circleci/config.yml example
- run:
    name: Run Tests with Enhanced Reporting
    command: |
      npm test -- --testResultsProcessor=jest-junit
- store_test_results:
    path: test-results
```

### API Integration Patterns
```javascript
// Example: Auto-create GitHub issues for flaky tests
const flakyTests = await getFlakyTestsFromCircleCI();
for (const test of flakyTests) {
  if (test.failureRate > 0.3) {
    await createGitHubIssue({
      title: `Flaky Test: ${test.name}`,
      body: `Failure rate: ${test.failureRate * 100}%\n${test.recommendations}`
    });
  }
}
```

## 🆘 Troubleshooting

### Common Issues

**Q: Test Insights not showing flaky tests**
A: Ensure you're using `store_test_results` and have multiple test runs on the same commit

**Q: API calls failing**
A: Verify your CircleCI API token has the correct permissions

**Q: Demo tests not exhibiting flakiness**
A: Flaky tests are intentionally random - run multiple times to see failures

### Getting Help
- Check CircleCI documentation: https://circleci.com/docs/insights-tests/
- CircleCI Support: https://support.circleci.com/
- Community Forum: https://discuss.circleci.com/

## 📚 Additional Resources

- [CircleCI Test Insights Documentation](https://circleci.com/docs/insights-tests/)
- [Flaky Test Detection Blog Post](https://circleci.com/blog/introducing-test-insights-with-flaky-test-detection/)
- [CircleCI API Documentation](https://circleci.com/docs/api/)
- [Best Practices for Test Reliability](https://circleci.com/blog/reducing-flaky-test-failures/)

## 🤝 Contributing

This demo is designed to showcase CircleCI's capabilities. Contributions that improve the demonstration or add realistic flaky test patterns are welcome.

## 📄 License

MIT License - see LICENSE file for details.

---

**🎉 Ready to see CircleCI's automatic flaky test detection in action?**

Run `./demo/run-demo.sh` and watch CircleCI identify flaky tests automatically!