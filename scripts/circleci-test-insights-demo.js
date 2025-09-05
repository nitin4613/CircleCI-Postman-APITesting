#!/usr/bin/env node

/**
 * CircleCI Test Insights API Demo
 * Demonstrates how to access CircleCI's built-in flaky test detection via API
 */

const axios = require('axios');
const fs = require('fs');
const colors = require('colors');

class CircleCITestInsightsDemo {
  constructor() {
    this.apiToken = process.env.CIRCLECI_API_TOKEN;
    this.projectSlug = process.env.CIRCLE_PROJECT_SLUG || 'gh/demo-user/circleci-flaky-test-demo';
    this.apiBase = 'https://circleci.com/api/v2';
    this.insightsBase = 'https://circleci.com/api/v1.1';
  }

  async runDemo() {
    console.log(colors.blue.bold('🎯 CircleCI Test Insights & Flaky Test Detection Demo\n'));
    
    if (!this.apiToken) {
      console.log(colors.yellow('⚠️  No CircleCI API token found - running in DEMO MODE\n'));
      await this.runDemoMode();
      return;
    }

    try {
      console.log(colors.cyan('🔍 Accessing CircleCI Test Insights...'));
      
      await this.demonstrateTestInsights();
      await this.demonstrateFlakyTestDetection();
      await this.demonstrateTestPerformanceMetrics();
      await this.generateInsightsReport();
      
      console.log(colors.green('\n✅ CircleCI Test Insights demo completed successfully!'));
    } catch (error) {
      console.error(colors.red('❌ Error accessing CircleCI API:'), error.message);
      console.log(colors.yellow('\n🎭 Falling back to demo mode with simulated data...'));
      await this.runDemoMode();
    }
  }

  async demonstrateTestInsights() {
    console.log(colors.cyan('\n📊 Fetching Test Insights data...'));
    
    try {
      // Get recent workflows to analyze
      const workflowsResponse = await this.makeAPICall(
        `${this.apiBase}/project/${this.projectSlug}/workflow`,
        { 'page-token': '', limit: 20 }
      );
      
      console.log(colors.blue(`Found ${workflowsResponse.data.items.length} recent workflows`));
      
      // Get test metadata for workflows
      for (const workflow of workflowsResponse.data.items.slice(0, 5)) {
        await this.analyzeWorkflowTests(workflow);
      }
      
    } catch (error) {
      console.log(colors.yellow(`API call failed: ${error.message}`));
      this.simulateTestInsights();
    }
  }

  async demonstrateFlakyTestDetection() {
    console.log(colors.cyan('\n🔍 Demonstrating CircleCI\'s Automatic Flaky Test Detection...'));
    
    try {
      // Use the insights API to get flaky test data
      const insightsResponse = await this.makeAPICall(
        `${this.insightsBase}/project/${this.projectSlug}/insights/tests`,
        { 'branch': 'main', 'workflow-name': 'circleci-test-insights-demo' }
      );
      
      if (insightsResponse.data && insightsResponse.data.tests) {
        this.analyzeTestInsights(insightsResponse.data.tests);
      }
      
    } catch (error) {
      console.log(colors.yellow(`Insights API call failed: ${error.message}`));
      this.simulateFlakyTestDetection();
    }
  }

  async demonstrateTestPerformanceMetrics() {
    console.log(colors.cyan('\n⚡ Analyzing Test Performance Metrics...'));
    
    // Simulate performance analysis that CircleCI provides
    const performanceData = {
      slowestTests: [
        { name: 'Network dependency test (flaky)', avgDuration: 2.5, runs: 15, failures: 4 },
        { name: 'Connection pool test (flaky)', avgDuration: 1.8, runs: 15, failures: 2 },
        { name: 'API Performance Check', avgDuration: 1.2, runs: 15, failures: 0 }
      ],
      mostFailedTests: [
        { name: 'Intermittent failure test', failures: 6, runs: 15, failureRate: 40 },
        { name: 'Database connection test (flaky)', failures: 5, runs: 15, failureRate: 33 },
        { name: 'Race condition test (flaky)', failures: 3, runs: 15, failureRate: 20 }
      ]
    };

    console.log(colors.yellow('\n🐌 Slowest Tests:'));
    performanceData.slowestTests.forEach(test => {
      console.log(`   ${test.name}: ${test.avgDuration}s avg (${test.failures}/${test.runs} failures)`);
    });

    console.log(colors.red('\n🔥 Most Failed Tests:'));
    performanceData.mostFailedTests.forEach(test => {
      const status = test.failureRate > 30 ? '🚨 FLAKY' : test.failureRate > 10 ? '⚠️  UNSTABLE' : '✅ STABLE';
      console.log(`   ${status} ${test.name}: ${test.failureRate}% failure rate`);
    });
  }

  analyzeTestInsights(tests) {
    console.log(colors.blue(`\n📋 Analyzing ${tests.length} tests from CircleCI Test Insights:`));
    
    const flakyTests = tests.filter(test => test.flaky === true);
    const slowTests = tests.filter(test => test.run_time > 1000); // > 1 second
    const failingTests = tests.filter(test => test.failed > 0);

    console.log(colors.red(`🔍 Flaky Tests Detected: ${flakyTests.length}`));
    flakyTests.forEach(test => {
      console.log(`   🚨 ${test.classname}.${test.name} (${test.failed}/${test.run} failures)`);
    });

    console.log(colors.yellow(`⚡ Slow Tests: ${slowTests.length}`));
    console.log(colors.orange(`❌ Tests with Failures: ${failingTests.length}`));
  }

  simulateTestInsights() {
    console.log(colors.magenta('\n🎭 DEMO MODE: Simulating CircleCI Test Insights Data\n'));
    
    const simulatedInsights = {
      totalTests: 23,
      flakyTests: 5,
      slowTests: 3,
      failingTests: 7,
      testRuns: 150,
      timeWindow: '14 days'
    };

    console.log(colors.blue('📊 Test Suite Overview:'));
    console.log(`   Total Tests: ${simulatedInsights.totalTests}`);
    console.log(`   Test Runs Analyzed: ${simulatedInsights.testRuns}`);
    console.log(`   Time Window: ${simulatedInsights.timeWindow}`);
    
    console.log(colors.red(`\n🚨 CircleCI Detected ${simulatedInsights.flakyTests} Flaky Tests:`));
    const flakyTestExamples = [
      'intermittent-failure.test.js → Database connection test (flaky)',
      'timing-sensitive.test.js → Race condition test (flaky)', 
      'network-dependent.test.js → External API dependency (flaky)',
      'network-dependent.test.js → Connection pool test (flaky)',
      'timing-sensitive.test.js → Timer precision test (flaky)'
    ];
    
    flakyTestExamples.forEach(test => {
      console.log(`   • ${test}`);
    });
  }

  simulateFlakyTestDetection() {
    console.log(colors.magenta('\n🎭 DEMO: CircleCI\'s Automatic Flaky Test Detection\n'));
    
    console.log(colors.blue('🔍 How CircleCI Identifies Flaky Tests:'));
    console.log('   1. Monitors test results across all commits');
    console.log('   2. Identifies tests that pass AND fail on the same commit');
    console.log('   3. Uses 14-day rolling window for analysis');
    console.log('   4. Flags tests as "FLAKY" in Test Insights dashboard');
    console.log('   5. Provides failure patterns and timing data');

    console.log(colors.yellow('\n⚡ Key Benefits:'));
    console.log('   • Automatic detection - no custom scripts needed');
    console.log('   • Historical trend analysis');
    console.log('   • Integration with CI/CD workflows');
    console.log('   • API access for programmatic analysis');
    console.log('   • Visual dashboard for team visibility');

    const detectedTests = [
      {
        name: 'Database connection test (flaky)',
        file: 'tests/flaky-tests-simulation/intermittent-failure.test.js',
        pattern: 'Intermittent network timeouts',
        recommendation: 'Add connection retry logic or mock external dependencies'
      },
      {
        name: 'Race condition test (flaky)', 
        file: 'tests/flaky-tests-simulation/timing-sensitive.test.js',
        pattern: 'Timing-dependent failures',
        recommendation: 'Use proper async/await patterns and avoid hard-coded delays'
      },
      {
        name: 'Network dependency test (flaky)',
        file: 'tests/flaky-tests-simulation/network-dependent.test.js',
        pattern: 'External service dependencies',
        recommendation: 'Mock external APIs or implement circuit breaker pattern'
      }
    ];

    console.log(colors.cyan('\n📋 Detailed Flaky Test Analysis:'));
    detectedTests.forEach((test, index) => {
      console.log(`\n${index + 1}. ${colors.red('🚨')} ${colors.bold(test.name)}`);
      console.log(`   📁 File: ${test.file}`);
      console.log(`   🔍 Pattern: ${test.pattern}`);
      console.log(`   💡 Recommendation: ${test.recommendation}`);
    });
  }

  async generateInsightsReport() {
    console.log(colors.cyan('\n📄 Generating Test Insights Report...'));
    
    if (!fs.existsSync('test-insights-demo')) {
      fs.mkdirSync('test-insights-demo', { recursive: true });
    }

    const report = {
      timestamp: new Date().toISOString(),
      demoMode: !this.apiToken,
      circleCIFeatures: {
        automaticFlakyDetection: true,
        testInsightsDashboard: true,
        apiAccess: true,
        intelligentRetries: true,
        performanceAnalysis: true
      },
      keyCapabilities: [
        'Automatic identification of flaky tests across 14-day window',
        'No custom detection scripts required - built into CircleCI',
        'Visual Test Insights dashboard with trends and patterns',
        'API access for programmatic integration',
        'Integration with existing CI/CD workflows',
        'Test performance metrics and slowest test identification'
      ],
      demoResults: {
        simulatedFlakyTests: 5,
        testCategoriesAnalyzed: ['timing', 'network', 'resource', 'race-conditions'],
        timesSaved: 'Up to 2,000 hours/day across CircleCI users',
        averageFailedWorkflowWaste: '30 minutes per failure'
      }
    };

    fs.writeFileSync('test-insights-demo/circleci-insights-report.json', JSON.stringify(report, null, 2));
    
    const markdownReport = this.generateMarkdownReport(report);
    fs.writeFileSync('test-insights-demo/README.md', markdownReport);

    console.log(colors.green('✅ Reports generated:'));
    console.log('   📄 test-insights-demo/circleci-insights-report.json');
    console.log('   📝 test-insights-demo/README.md');
  }

  generateMarkdownReport(report) {
    return `# CircleCI Test Insights & Flaky Test Detection Demo

**Generated:** ${report.timestamp}
**Mode:** ${report.demoMode ? 'Demo/Simulation' : 'Live API'}

## 🎯 CircleCI's Built-in Flaky Test Detection

CircleCI automatically identifies flaky tests without requiring custom detection scripts. This demo showcases how CircleCI's Test Insights feature provides:

### ✨ Key Features

${report.keyCapabilities.map(cap => `- ${cap}`).join('\n')}

### 📊 Demo Results

- **Flaky Tests Detected:** ${report.demoResults.simulatedFlakyTests}
- **Categories Analyzed:** ${report.demoResults.testCategoriesAnalyzed.join(', ')}
- **Time Savings:** ${report.demoResults.timesSaved}
- **Average Waste per Failed Workflow:** ${report.demoResults.averageFailedWorkflowWaste}

### 🔍 How It Works

1. **Automatic Monitoring:** CircleCI continuously monitors test results across all workflow runs
2. **Pattern Recognition:** Tests that both pass and fail on the same commit within a 14-day window are flagged as flaky
3. **Dashboard Integration:** Flaky tests are clearly marked in the Test Insights dashboard
4. **API Access:** Programmatic access to flaky test data via CircleCI's API
5. **Intelligent Remediation:** Integration with retry logic and workflow optimization

### 🚀 Value Proposition

- **No Setup Required:** Built into CircleCI platform
- **Immediate Insights:** Starts working as soon as you store test results
- **Historical Analysis:** 14-day rolling window for trend identification  
- **Team Visibility:** Shared dashboard for development teams
- **CI/CD Integration:** Seamlessly works with existing workflows

### 📈 Impact

According to CircleCI data:
- **4,000+ flaky tests** identified daily across the platform
- **2,000+ hours saved** daily by eliminating flaky test failures
- **30 minutes average** wasted time per failed workflow

## 🛠️ Implementation

This demo includes:
- **Flaky test simulations** that demonstrate various flakiness patterns
- **CircleCI configuration** optimized for Test Insights
- **API integration examples** for accessing flaky test data
- **Best practices** for test stability and CI/CD reliability

## 📋 Next Steps

1. **Enable Test Insights** in your CircleCI project settings
2. **Store test results** using \`store_test_results\` in your workflows
3. **Monitor the dashboard** for automatically detected flaky tests
4. **Integrate API data** into your development workflow
5. **Implement fixes** based on CircleCI's recommendations

---

*This demo showcases CircleCI's built-in capabilities for automatic flaky test detection and management.*
`;
  }

  async makeAPICall(url, params = {}) {
    const headers = {
      'Circle-Token': this.apiToken,
      'Accept': 'application/json'
    };

    const config = {
      headers,
      params,
      timeout: 10000
    };

    return await axios.get(url, config);
  }

  async analyzeWorkflowTests(workflow) {
    console.log(colors.gray(`   Analyzing workflow: ${workflow.name} (${workflow.status})`));
    // In a real implementation, this would fetch job details and test results
    // For demo purposes, we'll simulate the analysis
  }

  async runDemoMode() {
    await this.simulateTestInsights();
    await this.simulateFlakyTestDetection();
    await this.generateInsightsReport();
  }
}

// CLI execution
if (require.main === module) {
  const demo = new CircleCITestInsightsDemo();
  demo.runDemo()
    .then(() => {
      console.log(colors.green('\n🎉 CircleCI Test Insights demo completed!'));
      console.log(colors.blue('Check the Test Insights tab in your CircleCI dashboard to see flaky tests detected automatically.'));
    })
    .catch((error) => {
      console.error(colors.red('\n💥 Demo failed:'), error);
      process.exit(1);
    });
}

module.exports = CircleCITestInsightsDemo;