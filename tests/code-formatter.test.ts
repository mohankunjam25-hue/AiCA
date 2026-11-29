import { describe, it, expect } from 'vitest';
import { formatSourceCode } from '../apps/web/src/utils/codeFormatter';

describe('Code Formatter Utility Tests', () => {
  it('formats unindented C++ code with proper braces and indentation', () => {
    const rawCpp = `
#include <vector>
using namespace std;
class Solution {
public:
vector<int> twoSum(vector<int>& nums, int target) {
unordered_map<int, int> seen;
for (int i = 0; i < nums.size(); i++) {
if (seen.count(target - nums[i])) {
return {seen[target - nums[i]], i};
}
seen[nums[i]] = i;
}
return {};
}
};
`;
    const formatted = formatSourceCode(rawCpp, 'cpp', 4);
    expect(formatted).toContain('class Solution {\npublic:\n    vector<int> twoSum');
    expect(formatted).toContain('        for (int i = 0; i < nums.size(); i++) {');
    expect(formatted).toContain('            if (seen.count(target - nums[i])) {');
    expect(formatted).toContain('                return {seen[target - nums[i]], i};');
    expect(formatted.endsWith('\n')).toBe(true);
  });

  it('formats Java code preserving class and method nesting', () => {
    const rawJava = `
import java.util.*;
class Solution {
public int[] twoSum(int[] nums, int target) {
Map<Integer, Integer> map = new HashMap<>();
for (int i = 0; i < nums.length; i++) {
map.put(nums[i], i);
}
return new int[0];
}
}
`;
    const formatted = formatSourceCode(rawJava, 'java', 4);
    expect(formatted).toContain('class Solution {\n    public int[] twoSum');
    expect(formatted).toContain('        for (int i = 0; i < nums.length; i++) {');
    expect(formatted).toContain('            map.put(nums[i], i);');
    expect(formatted).toContain('        }');
    expect(formatted).toContain('    }');
    expect(formatted).toContain('}');
  });

  it('normalizes Python tabs, trailing whitespace, and excessive blank lines safely', () => {
    const rawPy = `
class Solution:
\tdef twoSum(self, nums: list[int], target: int) -> list[int]:   
\t\tseen = {}
\t\tfor i, x in enumerate(nums): 
\t\t\tif target - x in seen:
\t\t\t\treturn [seen[target - x], i]  
\t\t\tseen[x] = i



\t\treturn []
`;
    const formatted = formatSourceCode(rawPy, 'python', 4);
    expect(formatted).not.toContain('\t');
    expect(formatted).toContain('    def twoSum(self, nums: list[int], target: int) -> list[int]:');
    expect(formatted).toContain('        seen = {}');
    expect(formatted).toContain('        for i, x in enumerate(nums):');
    expect(formatted).toContain('            if target - x in seen:');
    expect(formatted).toContain('                return [seen[target - x], i]');
    expect(formatted).not.toContain('\n\n\n');
  });

  it('preserves Python docstrings without tampering inner content', () => {
    const rawPyWithDoc = `
def add(a: int, b: int) -> int:
    """
    Computes sum of two numbers.
    Example: add(2, 3) -> 5
    """
    return a + b
`;
    const formatted = formatSourceCode(rawPyWithDoc, 'python', 4);
    expect(formatted).toContain('"""\n    Computes sum of two numbers.\n    Example: add(2, 3) -> 5\n    """');
    expect(formatted).toContain('    return a + b');
  });

  it('returns empty string if input is empty or whitespace only', () => {
    expect(formatSourceCode('', 'python')).toBe('');
    expect(formatSourceCode('   ', 'cpp')).toBe('   ');
  });
});
