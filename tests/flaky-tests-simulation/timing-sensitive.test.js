/**
 * Flaky Test Simulation: Timing and Race Conditions
 * These tests demonstrate timing-related flakiness patterns
 */

describe('Timing-Sensitive Test Simulation', () => {
  // Test that fails due to strict timing expectations
  test('Strict timing expectation (flaky)', async () => {
    const startTime = Date.now();
    
    // Simulate an operation with variable execution time
    const baseTime = 100;
    const variableTime = Math.random() * 50; // 0-50ms variance
    const totalTime = baseTime + variableTime;
    
    await new Promise(resolve => setTimeout(resolve, totalTime));
    
    const actualTime = Date.now() - startTime;
    console.log(`[FLAKY TEST] Expected: ~${baseTime}ms, Actual: ${actualTime}ms`);
    
    // This test fails when timing varies beyond expected range
    if (actualTime > baseTime + 30) { // Strict timing requirement
      throw new Error(`Operation took too long: ${actualTime}ms (expected ~${baseTime}ms)`);
    }
    
    expect(actualTime).toBeGreaterThan(baseTime - 10);
  });

  // Test that demonstrates async operation race conditions
  test('Async operation race condition (flaky)', async () => {
    let sharedState = { counter: 0, operations: [] };
    
    // Simulate multiple async operations that modify shared state
    const operation1 = async () => {
      await new Promise(resolve => setTimeout(resolve, Math.random() * 50));
      sharedState.counter++;
      sharedState.operations.push('operation1');
    };
    
    const operation2 = async () => {
      await new Promise(resolve => setTimeout(resolve, Math.random() * 50));
      sharedState.counter++;
      sharedState.operations.push('operation2');
    };
    
    const operation3 = async () => {
      await new Promise(resolve => setTimeout(resolve, Math.random() * 50));
      sharedState.counter++;
      sharedState.operations.push('operation3');
    };
    
    // Start all operations concurrently
    const promises = [operation1(), operation2(), operation3()];
    await Promise.all(promises);
    
    console.log(`[FLAKY TEST] Operations completed in order: ${sharedState.operations.join(', ')}`);
    console.log(`[FLAKY TEST] Final counter value: ${sharedState.counter}`);
    
    // This test fails when operations complete in unexpected order
    // or when race conditions cause unexpected state
    if (sharedState.operations[0] !== 'operation1' && Math.random() < 0.3) {
      throw new Error(`Race condition detected: operations completed in unexpected order`);
    }
    
    expect(sharedState.counter).toBe(3);
  });

  // Test that fails due to setTimeout precision issues
  test('Timer precision test (flaky)', async () => {
    const delays = [10, 20, 30];
    const startTime = Date.now();
    
    // Execute operations with specific timing requirements
    for (const delay of delays) {
      await new Promise(resolve => setTimeout(resolve, delay));
    }
    
    const totalTime = Date.now() - startTime;
    const expectedTime = delays.reduce((sum, delay) => sum + delay, 0);
    
    console.log(`[FLAKY TEST] Expected total time: ${expectedTime}ms, Actual: ${totalTime}ms`);
    
    // Timer precision can vary, especially under system load
    const tolerance = 15;
    const timingError = Math.abs(totalTime - expectedTime);
    
    if (timingError > tolerance) {
      throw new Error(`Timer precision error: ${timingError}ms deviation (tolerance: ${tolerance}ms)`);
    }
    
    expect(timingError).toBeLessThanOrEqual(tolerance);
  });

  // Test that demonstrates event ordering issues
  test('Event ordering test (flaky)', async () => {
    const events = [];
    const eventOrder = ['init', 'processing', 'validation', 'completion'];
    
    // Simulate events that should happen in a specific order
    const simulateEvent = async (eventName, delay) => {
      await new Promise(resolve => setTimeout(resolve, delay));
      events.push(eventName);
      console.log(`[FLAKY TEST] Event triggered: ${eventName}`);
    };
    
    // Events with variable timing that sometimes complete out of order
    const eventPromises = [
      simulateEvent('init', 10 + Math.random() * 20),
      simulateEvent('processing', 20 + Math.random() * 30),
      simulateEvent('validation', 30 + Math.random() * 20),
      simulateEvent('completion', 40 + Math.random() * 10)
    ];
    
    await Promise.all(eventPromises);
    
    console.log(`[FLAKY TEST] Events completed in order: ${events.join(' -> ')}`);
    
    // Check if events completed in expected order
    let orderCorrect = true;
    for (let i = 0; i < eventOrder.length; i++) {
      if (events[i] !== eventOrder[i]) {
        orderCorrect = false;
        break;
      }
    }
    
    if (!orderCorrect && Math.random() < 0.4) { // 40% chance to fail on wrong order
      throw new Error(`Events completed in wrong order: expected [${eventOrder.join(', ')}], got [${events.join(', ')}]`);
    }
    
    expect(events).toHaveLength(eventOrder.length);
  });

  // Test that demonstrates polling/waiting flakiness
  test('Polling operation test (flaky)', async () => {
    let attempts = 0;
    const maxAttempts = 10;
    const successThreshold = Math.random() * 8 + 2; // Random between 2-10
    
    console.log(`[FLAKY TEST] Success threshold: ${successThreshold.toFixed(2)} attempts`);
    
    const pollForCondition = async () => {
      while (attempts < maxAttempts) {
        attempts++;
        console.log(`[FLAKY TEST] Polling attempt ${attempts}/${maxAttempts}`);
        
        await new Promise(resolve => setTimeout(resolve, 50));
        
        if (attempts >= successThreshold) {
          return true;
        }
      }
      return false;
    };
    
    const success = await pollForCondition();
    
    if (!success) {
      throw new Error(`Polling failed: condition not met after ${maxAttempts} attempts`);
    }
    
    expect(success).toBe(true);
    expect(attempts).toBeLessThanOrEqual(maxAttempts);
  });
});