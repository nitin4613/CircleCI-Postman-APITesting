#!/usr/bin/env node

/**
 * Flaky Test Detection System
 * Analyzes test results from multiple runs to identify intermittent failures
 */

const fs = require('fs');
const path = require('path');
const colors = require('colors');

class FlakyTestDetector {
  constructor() {
    this.testResults = [];
    this.flakyTests = [];
    this.analysisConfig = {
      minimumRuns: 3,
      flakinessThreshold: 0.2, // 20% failure rate indicates flakiness
      confidenceLevel: 0.8,
      patterns: {
        timeout: /timeout|ETIMEDOUT|connection.*timeout/i,
        race: /race.*condition|timing|async.*order/i,
        network: /network|connection|ECONNREFUSED|DNS|SSL/i,
        resource: /memory|cpu|resource|system.*load/i,
        external: /external.*service|api.*error|third.*party/i
      }
    };
  }

  async detectFlakyTests() {
    console.log(colors.blue('🔍 Starting Flaky Test Detection Analysis...'));
    
    try {
      await this.loadTestResults();
      await this.analyzeTestStability();
      await this.categorizeFlakiness();
      await this.generateReport();
      
      console.log(colors.green('✅ Flaky test analysis completed successfully'));
      return this.flakyTests;
    } catch (error) {
      console.error(colors.red('❌ Error during flaky test detection:', error.message));
      throw error;
    }
  }

  async loadTestResults() {
    console.log(colors.cyan('📁 Loading test results from multiple runs...'));
    
    const testResultsDir = 'test-results';
    if (!fs.existsSync(testResultsDir)) {
      console.log(colors.yellow('⚠️  No test results directory found, creating sample data...'));
      await this.createSampleTestResults();
    }

    const runs = fs.readdirSync(testResultsDir, { withFileTypes: true })
      .filter(dirent => dirent.isDirectory() && dirent.name.startsWith('flaky-run-'))
      .map(dirent => dirent.name);

    console.log(colors.blue(`📊 Found ${runs.length} test runs to analyze`));

    for (const run of runs) {
      const runPath = path.join(testResultsDir, run);
      const outputLogPath = path.join(runPath, 'output.log');
      const metadataPath = path.join(runPath, 'metadata.json');

      if (fs.existsSync(outputLogPath)) {
        const output = fs.readFileSync(outputLogPath, 'utf8');
        const metadata = fs.existsSync(metadataPath) 
          ? JSON.parse(fs.readFileSync(metadataPath, 'utf8'))
          : { run_id: run, timestamp: new Date().toISOString() };

        this.testResults.push({
          runId: metadata.run_id,
          timestamp: metadata.timestamp,
          output,
          tests: this.parseTestOutput(output)
        });
      }
    }

    console.log(colors.blue(`✅ Loaded results from ${this.testResults.length} test runs`));
  }

  parseTestOutput(output) {
    const tests = [];
    const lines = output.split('\n');
    
    let currentSuite = '';
    let currentTest = '';
    
    for (const line of lines) {
      // Parse Jest output format
      if (line.includes('PASS') || line.includes('FAIL')) {
        const suitMatch = line.match(/(?:PASS|FAIL)\s+(.+\.test\.js)/);
        if (suitMatch) {
          currentSuite = suitMatch[1];
        }
      }
      
      // Individual test results
      if (line.includes('✓') || line.includes('✗') || line.includes('×')) {
        const testMatch = line.match(/\s+[✓✗×]\s+(.+)/);
        if (testMatch) {
          currentTest = testMatch[1].trim();
          tests.push({
            suite: currentSuite,
            name: currentTest,
            status: line.includes('✓') ? 'passed' : 'failed',
            error: line.includes('✗') || line.includes('×') ? this.extractError(output, currentTest) : null
          });
        }
      }
      
      // Handle flaky test markers
      if (line.includes('[FLAKY TEST]')) {
        const flakyMatch = line.match(/\[FLAKY TEST\]\s*(.+)/);
        if (flakyMatch) {
          // Look for the previous test context
          if (currentTest) {
            const testIndex = tests.findIndex(t => t.name === currentTest);
            if (testIndex >= 0) {
              tests[testIndex].flakyMarker = flakyMatch[1];
            }
          }
        }
      }
    }
    
    return tests;
  }

  extractError(output, testName) {
    const lines = output.split('\n');
    const testIndex = lines.findIndex(line => line.includes(testName));
    
    if (testIndex >= 0) {
      // Look for error message in subsequent lines
      for (let i = testIndex + 1; i < Math.min(testIndex + 10, lines.length); i++) {
        const line = lines[i].trim();
        if (line.startsWith('Error:') || line.includes('throw new Error')) {
          return line;
        }
      }
    }
    
    return null;
  }

  async analyzeTestStability() {
    console.log(colors.cyan('📈 Analyzing test stability patterns...'));
    
    // Group tests by name across all runs
    const testsByName = {};
    
    for (const run of this.testResults) {
      for (const test of run.tests) {
        const testKey = `${test.suite}:${test.name}`;
        if (!testsByName[testKey]) {
          testsByName[testKey] = {
            suite: test.suite,
            name: test.name,
            runs: [],
            totalRuns: 0,
            failures: 0,
            successes: 0
          };
        }
        
        testsByName[testKey].runs.push({
          runId: run.runId,
          timestamp: run.timestamp,
          status: test.status,
          error: test.error,
          flakyMarker: test.flakyMarker
        });
        
        testsByName[testKey].totalRuns++;
        if (test.status === 'failed') {
          testsByName[testKey].failures++;
        } else {
          testsByName[testKey].successes++;
        }
      }
    }

    // Identify flaky tests based on failure patterns
    for (const [testKey, testData] of Object.entries(testsByName)) {
      if (testData.totalRuns < this.analysisConfig.minimumRuns) {
        continue;
      }

      const failureRate = testData.failures / testData.totalRuns;
      const isFlaky = failureRate > 0 && failureRate < 1 - this.analysisConfig.flakinessThreshold;
      
      if (isFlaky || failureRate >= this.analysisConfig.flakinessThreshold) {
        this.flakyTests.push({
          ...testData,
          failureRate,
          flakinessScore: this.calculateFlakinessScore(testData),
          isConsistentlyFailing: failureRate >= 0.8,
          isIntermittentlyFailing: failureRate > 0 && failureRate < 0.8,
          confidenceLevel: this.calculateConfidenceLevel(testData)
        });
      }
    }

    console.log(colors.blue(`🎯 Identified ${this.flakyTests.length} potentially flaky tests`));
  }

  calculateFlakinessScore(testData) {
    const { failures, successes, totalRuns } = testData;
    
    if (totalRuns === 0) return 0;
    
    // Base score on failure rate
    const failureRate = failures / totalRuns;
    
    // Adjust score based on intermittency (tests that sometimes pass, sometimes fail are more flaky)
    let intermittencyBonus = 0;
    if (failures > 0 && successes > 0) {
      intermittencyBonus = Math.min(failures, successes) / totalRuns * 0.5;
    }
    
    // Factor in total runs (more data = higher confidence)
    const dataConfidence = Math.min(totalRuns / 10, 1);
    
    return Math.min((failureRate + intermittencyBonus) * dataConfidence, 1);
  }

  calculateConfidenceLevel(testData) {
    const minRuns = this.analysisConfig.minimumRuns;
    return Math.min(testData.totalRuns / (minRuns * 2), 1);
  }

  async categorizeFlakiness() {
    console.log(colors.cyan('🏷️  Categorizing flaky test patterns...'));
    
    for (const flakyTest of this.flakyTests) {
      flakyTest.categories = [];
      flakyTest.commonErrors = [];
      
      // Analyze error patterns
      const errorMessages = flakyTest.runs
        .filter(run => run.status === 'failed' && run.error)
        .map(run => run.error);
      
      const errorCounts = {};
      for (const error of errorMessages) {
        errorCounts[error] = (errorCounts[error] || 0) + 1;
      }
      
      flakyTest.commonErrors = Object.entries(errorCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([error, count]) => ({ error, count, frequency: count / flakyTest.failures }));

      // Categorize based on error patterns
      for (const [category, pattern] of Object.entries(this.analysisConfig.patterns)) {
        const hasPattern = errorMessages.some(error => pattern.test(error || ''));
        if (hasPattern) {
          flakyTest.categories.push(category);
        }
      }
      
      // Check for flaky markers in test output
      const hasExplicitFlakyMarkers = flakyTest.runs.some(run => run.flakyMarker);
      if (hasExplicitFlakyMarkers) {
        flakyTest.categories.push('intentionally-flaky');
      }
      
      // Default category if no patterns matched
      if (flakyTest.categories.length === 0) {
        flakyTest.categories.push('unknown');
      }
    }
    
    const categorySummary = {};
    for (const test of this.flakyTests) {
      for (const category of test.categories) {
        categorySummary[category] = (categorySummary[category] || 0) + 1;
      }
    }
    
    console.log(colors.blue('📊 Flakiness categories:'));
    for (const [category, count] of Object.entries(categorySummary)) {
      console.log(colors.gray(`   ${category}: ${count} tests`));
    }
  }

  async generateReport() {
    console.log(colors.cyan('📋 Generating flaky test analysis report...'));
    
    if (!fs.existsSync('flaky-analysis')) {
      fs.mkdirSync('flaky-analysis', { recursive: true });
    }

    // Generate JSON report
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        totalTestRuns: this.testResults.length,
        totalFlakyTests: this.flakyTests.length,
        analysisConfig: this.analysisConfig
      },
      flakyTests: this.flakyTests,
      recommendations: this.generateRecommendations()
    };

    fs.writeFileSync('flaky-analysis/flaky-tests.json', JSON.stringify(report, null, 2));

    // Generate human-readable report
    const readableReport = this.generateReadableReport(report);
    fs.writeFileSync('flaky-analysis/flaky-tests-report.md', readableReport);

    // Generate CI-friendly summary
    const summary = this.generateCISummary(report);
    fs.writeFileSync('flaky-analysis/ci-summary.txt', summary);

    console.log(colors.green('✅ Reports generated:'));
    console.log(colors.gray('   📄 flaky-analysis/flaky-tests.json'));
    console.log(colors.gray('   📝 flaky-analysis/flaky-tests-report.md'));
    console.log(colors.gray('   📊 flaky-analysis/ci-summary.txt'));
  }

  generateRecommendations() {
    const recommendations = [];
    
    if (this.flakyTests.length === 0) {
      recommendations.push({
        type: 'success',
        message: 'No flaky tests detected! Your test suite appears stable.',
        action: 'Continue monitoring test stability with regular analysis runs.'
      });
    }

    const highFlakinessTests = this.flakyTests.filter(t => t.flakinessScore > 0.5);
    if (highFlakinessTests.length > 0) {
      recommendations.push({
        type: 'high-priority',
        message: `${highFlakinessTests.length} tests show high flakiness scores`,
        action: 'Investigate and fix these tests immediately to improve CI reliability'
      });
    }

    const timeoutTests = this.flakyTests.filter(t => t.categories.includes('timeout'));
    if (timeoutTests.length > 0) {
      recommendations.push({
        type: 'timeout',
        message: `${timeoutTests.length} tests fail due to timeouts`,
        action: 'Review timeout values and consider increasing wait times or improving test isolation'
      });
    }

    const networkTests = this.flakyTests.filter(t => t.categories.includes('network'));
    if (networkTests.length > 0) {
      recommendations.push({
        type: 'network',
        message: `${networkTests.length} tests fail due to network issues`,
        action: 'Consider mocking external dependencies or implementing retry logic'
      });
    }

    return recommendations;
  }

  generateReadableReport(report) {
    let markdown = `# Flaky Test Analysis Report

Generated: ${report.timestamp}

## Summary

- **Total Test Runs Analyzed**: ${report.summary.totalTestRuns}
- **Flaky Tests Identified**: ${report.summary.totalFlakyTests}
- **Analysis Threshold**: ${(report.summary.analysisConfig.flakinessThreshold * 100).toFixed(1)}%

`;

    if (report.flakyTests.length === 0) {
      markdown += `## 🎉 Great News!

No flaky tests were detected in your test suite. This indicates good test stability and reliability.

`;
    } else {
      markdown += `## 🚨 Flaky Tests Detected

`;

      // Sort by flakiness score (highest first)
      const sortedTests = report.flakyTests.sort((a, b) => b.flakinessScore - a.flakinessScore);

      for (const test of sortedTests) {
        const priorityIcon = test.flakinessScore > 0.5 ? '🔥' : test.flakinessScore > 0.3 ? '⚠️' : '📋';
        
        markdown += `### ${priorityIcon} ${test.suite} - ${test.name}

- **Failure Rate**: ${(test.failureRate * 100).toFixed(1)}% (${test.failures}/${test.totalRuns} runs)
- **Flakiness Score**: ${(test.flakinessScore * 100).toFixed(1)}%
- **Categories**: ${test.categories.join(', ')}
- **Status**: ${test.isConsistentlyFailing ? 'Consistently Failing' : 'Intermittently Failing'}

`;

        if (test.commonErrors.length > 0) {
          markdown += `**Common Errors:**
`;
          for (const error of test.commonErrors) {
            markdown += `- ${error.error} (${error.count}x, ${(error.frequency * 100).toFixed(1)}% of failures)
`;
          }
          markdown += '\n';
        }
      }
    }

    markdown += `## 💡 Recommendations

`;
    for (const rec of report.recommendations) {
      const icon = rec.type === 'success' ? '✅' : 
                   rec.type === 'high-priority' ? '🔥' :
                   rec.type === 'timeout' ? '⏰' :
                   rec.type === 'network' ? '🌐' : '📝';
      
      markdown += `### ${icon} ${rec.message}

${rec.action}

`;
    }

    return markdown;
  }

  generateCISummary(report) {
    const lines = [
      '=== FLAKY TEST ANALYSIS SUMMARY ===',
      `Timestamp: ${report.timestamp}`,
      `Test Runs Analyzed: ${report.summary.totalTestRuns}`,
      `Flaky Tests Found: ${report.summary.totalFlakyTests}`,
      ''
    ];

    if (report.summary.totalFlakyTests > 0) {
      lines.push('FLAKY TESTS DETECTED:');
      
      const sortedTests = report.flakyTests
        .sort((a, b) => b.flakinessScore - a.flakinessScore)
        .slice(0, 10); // Top 10 most flaky

      for (const test of sortedTests) {
        const priority = test.flakinessScore > 0.5 ? 'HIGH' : 
                        test.flakinessScore > 0.3 ? 'MED' : 'LOW';
        lines.push(`[${priority}] ${test.suite}:${test.name} (${(test.failureRate * 100).toFixed(1)}% failure rate)`);
      }
    } else {
      lines.push('✅ NO FLAKY TESTS DETECTED');
    }

    return lines.join('\n');
  }

  async createSampleTestResults() {
    console.log(colors.yellow('🎭 Creating sample test results for demonstration...'));
    
    const sampleRuns = 5;
    const baseDir = 'test-results';
    
    if (!fs.existsSync(baseDir)) {
      fs.mkdirSync(baseDir, { recursive: true });
    }

    for (let i = 1; i <= sampleRuns; i++) {
      const runDir = path.join(baseDir, `flaky-run-${i}`);
      fs.mkdirSync(runDir, { recursive: true });

      // Create sample test output
      const sampleOutput = this.generateSampleTestOutput(i);
      fs.writeFileSync(path.join(runDir, 'output.log'), sampleOutput);

      // Create metadata
      const metadata = {
        run_id: i,
        timestamp: new Date(Date.now() - (sampleRuns - i) * 60000).toISOString(),
        build_num: `demo-${i}`
      };
      fs.writeFileSync(path.join(runDir, 'metadata.json'), JSON.stringify(metadata, null, 2));
    }

    console.log(colors.green(`✅ Created ${sampleRuns} sample test runs`));
  }

  generateSampleTestOutput(runId) {
    const outcomes = [
      { suite: 'tests/flaky-tests-simulation/intermittent-failure.test.js', tests: [
        { name: 'Database connection test (flaky)', pass: Math.random() > 0.3 },
        { name: 'Race condition test (flaky)', pass: Math.random() > 0.25 },
        { name: 'Resource constraint test (flaky)', pass: Math.random() > 0.4 }
      ]},
      { suite: 'tests/api-tests/health-check.test.js', tests: [
        { name: 'CircleCI API should be accessible', pass: Math.random() > 0.1 },
        { name: 'API response time should be acceptable', pass: Math.random() > 0.2 }
      ]},
      { suite: 'tests/unit-tests/core-functions.test.js', tests: [
        { name: 'should add two numbers correctly', pass: true },
        { name: 'should multiply two numbers correctly', pass: true }
      ]}
    ];

    let output = `FLAKY TEST DEMO - Run ${runId}\n\n`;
    
    for (const suite of outcomes) {
      const allPassed = suite.tests.every(t => t.pass);
      output += `${allPassed ? 'PASS' : 'FAIL'} ${suite.suite}\n`;
      
      for (const test of suite.tests) {
        const icon = test.pass ? '✓' : '✗';
        output += `  ${icon} ${test.name}\n`;
        
        if (!test.pass) {
          const errorTypes = [
            'Database connection timeout - simulated intermittent failure',
            'Operations completed in unexpected order',
            'Insufficient memory: 450.23MB available, 600MB required',
            'Network error: timeout - simulated network instability'
          ];
          const error = errorTypes[Math.floor(Math.random() * errorTypes.length)];
          output += `    Error: ${error}\n`;
        }
      }
      output += '\n';
    }

    return output;
  }
}

// CLI execution
if (require.main === module) {
  const detector = new FlakyTestDetector();
  detector.detectFlakyTests()
    .then(() => {
      console.log(colors.green('\n🎉 Flaky test detection completed successfully!'));
      process.exit(0);
    })
    .catch((error) => {
      console.error(colors.red('\n💥 Flaky test detection failed:'), error);
      process.exit(1);
    });
}

module.exports = FlakyTestDetector;