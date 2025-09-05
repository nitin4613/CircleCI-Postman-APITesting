#!/bin/bash

# CircleCI Flaky Test Detection Demo Runner
# This script demonstrates CircleCI's built-in flaky test detection capabilities

set -e

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m' # No Color

# Demo configuration
DEMO_NAME="CircleCI Test Insights & Flaky Test Detection"
DEMO_VERSION="1.0.0"

print_header() {
    echo -e "${BOLD}${BLUE}============================================${NC}"
    echo -e "${BOLD}${BLUE}  $DEMO_NAME Demo${NC}"
    echo -e "${BOLD}${BLUE}  Version: $DEMO_VERSION${NC}"
    echo -e "${BOLD}${BLUE}============================================${NC}"
    echo ""
}

print_section() {
    echo -e "${BOLD}${CYAN}📋 $1${NC}"
    echo ""
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

check_prerequisites() {
    print_section "Checking Prerequisites"
    
    # Check if we're in a git repository
    if ! git rev-parse --git-dir > /dev/null 2>&1; then
        print_error "This demo must be run from within a git repository"
        exit 1
    fi
    
    # Check for Node.js
    if ! command -v node &> /dev/null; then
        print_error "Node.js is required but not installed"
        exit 1
    fi
    
    # Check for npm
    if ! command -v npm &> /dev/null; then
        print_error "npm is required but not installed"
        exit 1
    fi
    
    print_success "All prerequisites met"
    echo ""
}

install_dependencies() {
    print_section "Installing Dependencies"
    
    if [ ! -d "node_modules" ]; then
        print_info "Installing Node.js dependencies..."
        npm install
        print_success "Dependencies installed"
    else
        print_info "Dependencies already installed"
    fi
    echo ""
}

demonstrate_flaky_tests() {
    print_section "Demonstrating Flaky Test Simulation"
    
    print_info "Running flaky test suite multiple times to generate data for CircleCI..."
    print_info "These tests intentionally fail intermittently to simulate real-world flakiness"
    echo ""
    
    for i in {1..3}; do
        echo -e "${YELLOW}🏃 Run $i/3 - Flaky Test Suite${NC}"
        
        # Create results directory
        mkdir -p test-results/demo-run-$i
        
        # Run flaky tests and capture results
        if npm run test:flaky > test-results/demo-run-$i/output.log 2>&1; then
            print_success "Run $i completed successfully"
        else
            print_warning "Run $i had some test failures (this is expected for flaky tests)"
        fi
        
        # Add metadata
        echo "{\"run_id\": $i, \"timestamp\": \"$(date -u +%Y-%m-%dT%H:%M:%SZ)\"}" > test-results/demo-run-$i/metadata.json
        
        sleep 1
    done
    
    echo ""
    print_success "Flaky test simulation completed - 3 runs generated"
    print_info "In a real CircleCI environment, this data would feed into Test Insights"
    echo ""
}

demonstrate_stable_tests() {
    print_section "Running Stable Test Suite"
    
    print_info "Running unit tests to show contrast with flaky tests..."
    
    if npm run test:unit; then
        print_success "Stable tests passed consistently"
    else
        print_warning "Some stable tests failed"
    fi
    
    echo ""
}

demonstrate_api_tests() {
    print_section "Running API Test Suite"
    
    print_info "Running API tests that may have network-related flakiness..."
    
    if npm run test:api; then
        print_success "API tests completed"
    else
        print_warning "Some API tests failed (possibly due to network conditions)"
    fi
    
    echo ""
}

run_circleci_insights_demo() {
    print_section "CircleCI Test Insights API Demo"
    
    print_info "Demonstrating how to access CircleCI's Test Insights data..."
    
    if node scripts/circleci-test-insights-demo.js; then
        print_success "Test Insights demo completed"
        print_info "Check test-insights-demo/ directory for generated reports"
    else
        print_error "Test Insights demo failed"
        return 1
    fi
    
    echo ""
}

show_circleci_features() {
    print_section "CircleCI Test Insights Features Showcase"
    
    echo -e "${BOLD}🎯 CircleCI's Built-in Flaky Test Detection:${NC}"
    echo ""
    echo -e "  ${GREEN}✓${NC} ${BOLD}Automatic Detection:${NC} No custom scripts needed"
    echo -e "  ${GREEN}✓${NC} ${BOLD}14-Day Analysis Window:${NC} Comprehensive historical view"
    echo -e "  ${GREEN}✓${NC} ${BOLD}Visual Dashboard:${NC} Test Insights tab in CircleCI UI"
    echo -e "  ${GREEN}✓${NC} ${BOLD}API Access:${NC} Programmatic integration capabilities"
    echo -e "  ${GREEN}✓${NC} ${BOLD}Performance Metrics:${NC} Slowest and most failed tests"
    echo -e "  ${GREEN}✓${NC} ${BOLD}Intelligent Retries:${NC} Automatic retry of flaky tests"
    echo ""
    
    echo -e "${BOLD}📊 Key Metrics:${NC}"
    echo -e "  • ${BLUE}4,000+ flaky tests${NC} identified daily across CircleCI platform"
    echo -e "  • ${BLUE}2,000+ hours saved${NC} daily by eliminating flaky test failures"
    echo -e "  • ${BLUE}30 minutes average${NC} wasted time per failed workflow"
    echo ""
}

show_demo_results() {
    print_section "Demo Results Summary"
    
    if [ -d "test-results" ]; then
        local run_count=$(find test-results -name "demo-run-*" -type d | wc -l | tr -d ' ')
        print_info "Generated $run_count test runs for analysis"
    fi
    
    if [ -f "test-insights-demo/README.md" ]; then
        print_success "Test Insights report generated"
        print_info "View test-insights-demo/README.md for detailed analysis"
    fi
    
    echo ""
    echo -e "${BOLD}🚀 Next Steps:${NC}"
    echo "1. Push this code to your CircleCI-connected repository"
    echo "2. Trigger the 'circleci-test-insights-demo' workflow"
    echo "3. View the Test Insights tab in your CircleCI dashboard"
    echo "4. Watch CircleCI automatically identify flaky tests"
    echo "5. Use the API to integrate insights into your development workflow"
    echo ""
}

cleanup_demo_data() {
    if [ "$1" == "--clean" ]; then
        print_section "Cleaning Up Demo Data"
        rm -rf test-results test-insights-demo coverage
        print_success "Demo data cleaned up"
        echo ""
    fi
}

show_help() {
    echo "CircleCI Flaky Test Detection Demo"
    echo ""
    echo "Usage:"
    echo "  ./demo/run-demo.sh [options]"
    echo ""
    echo "Options:"
    echo "  --help     Show this help message"
    echo "  --clean    Clean up generated demo data"
    echo "  --quick    Run abbreviated demo (skip some test runs)"
    echo ""
    echo "This demo showcases CircleCI's built-in Test Insights and flaky test detection."
    echo ""
}

main() {
    # Parse command line arguments
    case "${1:-}" in
        --help)
            show_help
            exit 0
            ;;
        --clean)
            cleanup_demo_data --clean
            exit 0
            ;;
        --quick)
            QUICK_MODE=true
            ;;
    esac
    
    print_header
    
    # Run demo steps
    check_prerequisites
    install_dependencies
    
    if [ "${QUICK_MODE:-false}" == "true" ]; then
        print_warning "Running in quick mode - abbreviated demo"
        demonstrate_flaky_tests() {
            print_section "Quick Flaky Test Demo"
            print_info "Running single flaky test iteration..."
            mkdir -p test-results/demo-run-1
            npm run test:flaky > test-results/demo-run-1/output.log 2>&1 || true
            print_success "Quick flaky test run completed"
            echo ""
        }
    fi
    
    demonstrate_flaky_tests
    demonstrate_stable_tests
    demonstrate_api_tests
    run_circleci_insights_demo
    show_circleci_features
    show_demo_results
    
    echo -e "${BOLD}${GREEN}🎉 Demo completed successfully!${NC}"
    echo ""
    echo -e "${BOLD}Remember:${NC} This demo simulates flaky tests locally."
    echo -e "The real magic happens when you push to CircleCI and view Test Insights!"
    echo ""
    
    cleanup_demo_data "$1"
}

# Run main function with all arguments
main "$@"