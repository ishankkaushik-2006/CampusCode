/**
 * Dynamic Driver & Starter Code Synthesis Service
 * Automatically creates trusted backend execution drivers and multi-language
 * starter templates for teacher-created problems without requiring hardcoded registry entries.
 */

const SUPPORTED_TYPES = [
  'int',
  'integer',
  'string',
  'boolean',
  'bool',
  'double',
  'float',
  'int_array',
  'int[]',
  'string_array',
  'string[]',
  'void'
];

/**
 * Normalizes type string to canonical token
 * @param {string} rawType
 * @returns {string}
 */
function normalizeType(rawType) {
  if (!rawType) return 'string';
  const t = String(rawType).trim().toLowerCase();
  if (t === 'int' || t === 'integer') return 'int';
  if (t === 'string' || t === 'str') return 'string';
  if (t === 'boolean' || t === 'bool') return 'boolean';
  if (t === 'double' || t === 'float') return 'double';
  if (t === 'int_array' || t === 'int[]' || t === 'vector<int>') return 'int_array';
  if (t === 'string_array' || t === 'string[]' || t === 'vector<string>') return 'string_array';
  if (t === 'void') return 'void';
  return 'string';
}

/**
 * Validates identifier name
 * @param {string} name
 * @returns {boolean}
 */
function isValidIdentifier(name) {
  return /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(String(name || '').trim());
}

/**
 * Validates execution configuration before problem creation or publication
 * @param {Object} config
 * @returns {{ valid: boolean, error?: string, normalizedConfig?: Object }}
 */
function validateExecutionConfig(config) {
  if (!config || typeof config !== 'object') {
    const err = 'Execution configuration must be an object';
    return {
      valid: false,
      isValid: false,
      error: err,
      errors: [err],
      config: null,
      normalizedConfig: null
    };
  }

  const executionType = String(config.executionType || 'FUNCTION').toUpperCase();
  if (executionType !== 'FUNCTION' && executionType !== 'STANDARD_IO') {
    const err = `Invalid executionType: '${executionType}'. Must be 'FUNCTION' or 'STANDARD_IO'.`;
    return {
      valid: false,
      isValid: false,
      error: err,
      errors: [err],
      config: null,
      normalizedConfig: null
    };
  }

  if (executionType === 'STANDARD_IO') {
    const normalized = {
      executionType: 'STANDARD_IO'
    };
    return {
      valid: true,
      isValid: true,
      error: null,
      errors: [],
      config: normalized,
      normalizedConfig: normalized
    };
  }

  // Validate FUNCTION type - support either nested functionSignature or top-level properties
  const sig = (config.functionSignature && typeof config.functionSignature === 'object')
    ? config.functionSignature
    : config;

  const methodName = String(sig.methodName || sig.functionName || '').trim();
  if (!methodName || !isValidIdentifier(methodName)) {
    const err = `Invalid function/method name: '${methodName}'. Must be a valid programming identifier.`;
    return {
      valid: false,
      isValid: false,
      error: err,
      errors: [err],
      config: null,
      normalizedConfig: null
    };
  }

  const rawReturnType = sig.returnType || 'int';
  const returnType = normalizeType(rawReturnType);

  const rawParams = Array.isArray(sig.parameters) ? sig.parameters : [];
  const normalizedParams = [];
  const seenParamNames = new Set();

  for (let i = 0; i < rawParams.length; i++) {
    const p = rawParams[i];
    const pName = String(p.name || `arg${i + 1}`).trim();
    if (!isValidIdentifier(pName)) {
      const err = `Invalid parameter name '${pName}' at index ${i}. Must be a valid identifier.`;
      return {
        valid: false,
        isValid: false,
        error: err,
        errors: [err],
        config: null,
        normalizedConfig: null
      };
    }
    if (seenParamNames.has(pName)) {
      const err = `Duplicate parameter name '${pName}' detected.`;
      return {
        valid: false,
        isValid: false,
        error: err,
        errors: [err],
        config: null,
        normalizedConfig: null
      };
    }
    seenParamNames.add(pName);
    normalizedParams.push({
      name: pName,
      type: normalizeType(p.type)
    });
  }

  const normalized = {
    executionType: 'FUNCTION',
    methodName,
    returnType,
    parameters: normalizedParams,
    functionSignature: {
      methodName,
      returnType,
      parameters: normalizedParams
    },
    customDrivers: config.customDrivers || null
  };

  return {
    valid: true,
    isValid: true,
    error: null,
    errors: [],
    config: normalized,
    normalizedConfig: normalized
  };
}

/**
 * Generates Starter Code for all 4 languages (C++, Python, Java, JavaScript)
 * @param {Object} config - Validated executionConfig
 * @param {string} problemTitle - Problem title for doc comments
 * @returns {Record<string, string>}
 */
function generateStarterCode(config, problemTitle = 'Solution') {
  const norm = validateExecutionConfig(config);
  const cfg = norm.normalizedConfig || { executionType: 'STANDARD_IO' };

  if (cfg.executionType === 'STANDARD_IO') {
    return {
      cpp: `// ${problemTitle}\n#include <iostream>\nusing namespace std;\n\nint main() {\n    // Read input from stdin\n    // Write your solution here\n    // Print output to stdout\n    return 0;\n}`,
      python: `# ${problemTitle}\nimport sys\n\ndef main():\n    # Read input from stdin\n    # Write your solution here\n    pass\n\nif __name__ == '__main__':\n    main()`,
      java: `// ${problemTitle}\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Read input from stdin\n        // Write your solution here\n    }\n}`,
      javascript: `// ${problemTitle}\nconst fs = require('fs');\n\nfunction main() {\n    const input = fs.readFileSync(0, 'utf-8').trim();\n    // Read input from stdin\n    // Write your solution here\n}\n\nmain();`
    };
  }

  const { methodName, returnType, parameters } = cfg;

  // C++ Mapping
  const typeMapCpp = {
    int: 'int',
    string: 'string',
    boolean: 'bool',
    double: 'double',
    int_array: 'vector<int>',
    string_array: 'vector<string>',
    void: 'void'
  };

  const defaultReturnCpp = {
    int: 'return 0;',
    string: 'return "";',
    boolean: 'return false;',
    double: 'return 0.0;',
    int_array: 'return {};',
    string_array: 'return {};',
    void: 'return;'
  };

  const cppParams = parameters.map(p => {
    const t = typeMapCpp[p.type] || 'string';
    if (t.startsWith('vector') || t === 'string') {
      return `${t}& ${p.name}`;
    }
    return `${t} ${p.name}`;
  }).join(', ');

  const cppStarter = `#include <vector>\n#include <string>\nusing namespace std;\n\nclass Solution {\npublic:\n    ${typeMapCpp[returnType] || 'int'} ${methodName}(${cppParams}) {\n        // Write your solution here\n        ${defaultReturnCpp[returnType] || 'return 0;'}\n    }\n};`;

  // Python Mapping
  const typeMapPy = {
    int: 'int',
    string: 'str',
    boolean: 'bool',
    double: 'float',
    int_array: 'List[int]',
    string_array: 'List[str]',
    void: 'None'
  };

  const pyParams = parameters.map(p => `${p.name}: ${typeMapPy[p.type] || 'str'}`).join(', ');
  const fullPyParams = pyParams ? `self, ${pyParams}` : 'self';

  const pythonStarter = `class Solution:\n    def ${methodName}(${fullPyParams}) -> ${typeMapPy[returnType] || 'int'}:\n        # Write your solution here\n        pass`;

  // Java Mapping
  const typeMapJava = {
    int: 'int',
    string: 'String',
    boolean: 'boolean',
    double: 'double',
    int_array: 'int[]',
    string_array: 'String[]',
    void: 'void'
  };

  const defaultReturnJava = {
    int: 'return 0;',
    string: 'return "";',
    boolean: 'return false;',
    double: 'return 0.0;',
    int_array: 'return new int[0];',
    string_array: 'return new String[0];',
    void: 'return;'
  };

  const javaParams = parameters.map(p => `${typeMapJava[p.type] || 'String'} ${p.name}`).join(', ');

  const javaStarter = `import java.util.*;\n\nclass Solution {\n    public ${typeMapJava[returnType] || 'int'} ${methodName}(${javaParams}) {\n        // Write your solution here\n        ${defaultReturnJava[returnType] || 'return 0;'}\n    }\n}`;

  // JavaScript Mapping
  const jsDocParams = parameters.map(p => `     * @param {${p.type === 'int' ? 'number' : p.type === 'int_array' ? 'number[]' : p.type}} ${p.name}`).join('\n');
  const jsParams = parameters.map(p => p.name).join(', ');

  const jsStarter = `class Solution {\n    /**\n${jsDocParams || '     *'}\n     * @return {${returnType === 'int' ? 'number' : returnType === 'int_array' ? 'number[]' : returnType}}\n     */\n    ${methodName}(${jsParams}) {\n        // Write your solution here\n        return ${returnType === 'boolean' ? 'false' : returnType === 'int' ? '0' : returnType === 'int_array' ? '[]' : '""'};\n    }\n}`;

  return {
    cpp: cppStarter,
    python: pythonStarter,
    java: javaStarter,
    javascript: jsStarter
  };
}

/**
 * Synthesizes trusted backend driver for a specific language
 * @param {Object} config - Validated executionConfig
 * @param {string} language - 'CPP' | 'PYTHON' | 'JAVA' | 'JAVASCRIPT'
 * @returns {{ headers: string, driver: string }}
 */
function generateDynamicDriver(config, language) {
  const norm = validateExecutionConfig(config);
  const cfg = norm.normalizedConfig || { executionType: 'STANDARD_IO' };
  const upperLang = String(language).trim().toUpperCase();

  // If STANDARD_IO, no custom driver is required
  if (cfg.executionType === 'STANDARD_IO') {
    return {
      headers: '',
      driver: ''
    };
  }

  // If teacher provided custom driver override for this language, use it
  if (cfg.customDrivers && cfg.customDrivers[upperLang]) {
    return {
      headers: '',
      driver: cfg.customDrivers[upperLang]
    };
  }

  const { methodName, returnType, parameters } = cfg;

  if (upperLang === 'CPP' || upperLang === 'C') {
    const headers = `#include <iostream>\n#include <vector>\n#include <string>\n#include <sstream>\n#include <algorithm>\n#include <cmath>\n#include <map>\n#include <unordered_map>\n#include <set>\n#include <unordered_set>\nusing namespace std;\n`;

    let parsingCode = '';
    const argNames = [];

    parameters.forEach((p, idx) => {
      const varName = p.name;
      argNames.push(varName);

      if (p.type === 'int') {
        parsingCode += `    long long ${varName};\n    if (!(std::cin >> ${varName})) return 0;\n`;
      } else if (p.type === 'string') {
        parsingCode += `    std::string ${varName};\n    if (!(std::cin >> ${varName})) return 0;\n    if (!${varName}.empty() && (${varName}.front() == '"' || ${varName}.front() == '\\'')) ${varName} = ${varName}.substr(1, ${varName}.size() - 2);\n`;
      } else if (p.type === 'boolean') {
        parsingCode += `    std::string ${varName}_raw;\n    if (!(std::cin >> ${varName}_raw)) return 0;\n    bool ${varName} = (${varName}_raw == "true" || ${varName}_raw == "1");\n`;
      } else if (p.type === 'double') {
        parsingCode += `    double ${varName};\n    if (!(std::cin >> ${varName})) return 0;\n`;
      } else if (p.type === 'int_array') {
        parsingCode += `    std::vector<int> ${varName};\n    {\n        std::string tok;\n        if (std::cin >> tok) {\n            if (tok.front() == '[') {\n                std::string rest;\n                while (tok.back() != ']' && std::cin >> rest) tok += " " + rest;\n                for (char &c : tok) { if (c == '[' || c == ']' || c == ',') c = ' '; }\n                std::stringstream ss(tok);\n                int v;\n                while (ss >> v) ${varName}.push_back(v);\n            } else {\n                int n = std::stoi(tok);\n                for (int i = 0; i < n; i++) { int v; std::cin >> v; ${varName}.push_back(v); }\n            }\n        }\n    }\n`;
      } else if (p.type === 'string_array') {
        parsingCode += `    std::vector<string> ${varName};\n    {\n        int n;\n        if (std::cin >> n) {\n            for (int i = 0; i < n; i++) { std::string v; std::cin >> v; ${varName}.push_back(v); }\n        }\n    }\n`;
      }
    });

    let printingCode = '';
    if (returnType === 'boolean') {
      printingCode = `    std::cout << (ans ? "true" : "false") << "\\n";`;
    } else if (returnType === 'int_array') {
      printingCode = `    for (size_t i = 0; i < ans.size(); i++) { std::cout << ans[i] << (i + 1 == ans.size() ? "" : " "); }\n    std::cout << "\\n";`;
    } else if (returnType === 'string_array') {
      printingCode = `    for (size_t i = 0; i < ans.size(); i++) { std::cout << ans[i] << (i + 1 == ans.size() ? "" : " "); }\n    std::cout << "\\n";`;
    } else if (returnType !== 'void') {
      printingCode = `    std::cout << ans << "\\n";`;
    }

    const driver = `
int main() {
    std::ios_base::sync_with_stdio(false);
    std::cin.tie(NULL);
${parsingCode}
    Solution solution;
    auto ans = solution.${methodName}(${argNames.join(', ')});
${printingCode}
    return 0;
}
`;
    return { headers, driver };
  }

  if (upperLang === 'PYTHON') {
    const headers = `import sys\nimport json\nimport math\nfrom typing import List, Dict, Optional\n`;

    let parsingCode = '';
    const argNames = [];

    parameters.forEach((p) => {
      const varName = p.name;
      argNames.push(varName);

      if (p.type === 'int') {
        parsingCode += `    ${varName} = int(next_token())\n`;
      } else if (p.type === 'string') {
        parsingCode += `    ${varName} = next_token().strip('"\\'')\n`;
      } else if (p.type === 'boolean') {
        parsingCode += `    ${varName} = next_token().lower() in ('true', '1')\n`;
      } else if (p.type === 'double') {
        parsingCode += `    ${varName} = float(next_token())\n`;
      } else if (p.type === 'int_array') {
        parsingCode += `    ${varName} = []\n    tok_${varName} = next_token()\n    if tok_${varName}.startswith('['):\n        buf_${varName} = tok_${varName}\n        while not buf_${varName}.endswith(']') and idx < len(tokens):\n            buf_${varName} += ' ' + next_token()\n        ${varName} = json.loads(buf_${varName})\n    elif tok_${varName}:\n        n_${varName} = int(tok_${varName})\n        for _ in range(n_${varName}):\n            ${varName}.append(int(next_token()))\n`;
      } else if (p.type === 'string_array') {
        parsingCode += `    ${varName} = []\n    n_${varName} = int(next_token())\n    for _ in range(n_${varName}):\n        ${varName}.append(next_token())\n`;
      }
    });

    const driver = `
def _campuscode_driver():
    raw_input = sys.stdin.read().strip()
    if not raw_input:
        return
    tokens = raw_input.split()
    idx = 0
    def next_token():
        nonlocal idx
        if idx >= len(tokens):
            return ""
        v = tokens[idx]
        idx += 1
        return v

${parsingCode}
    sol = Solution()
    ans = sol.${methodName}(${argNames.join(', ')})
    if ans is not None:
        if isinstance(ans, bool):
            print("true" if ans else "false")
        elif isinstance(ans, list):
            print(" ".join(str(x) for x in ans))
        else:
            print(ans)

if __name__ == "__main__":
    _campuscode_driver()
`;
    return { headers, driver };
  }

  if (upperLang === 'JAVA') {
    const headers = `import java.util.*;\nimport java.io.*;\n`;

    let parsingCode = '';
    const argNames = [];

    parameters.forEach((p) => {
      const varName = p.name;
      argNames.push(varName);

      if (p.type === 'int') {
        parsingCode += `        int ${varName} = scanner.nextInt();\n`;
      } else if (p.type === 'string') {
        parsingCode += `        String ${varName} = scanner.next();\n        if (${varName}.startsWith("\\"") && ${varName}.endsWith("\\"")) ${varName} = ${varName}.substring(1, ${varName}.length() - 1);\n`;
      } else if (p.type === 'boolean') {
        parsingCode += `        String ${varName}_raw = scanner.next();\n        boolean ${varName} = ${varName}_raw.equalsIgnoreCase("true") || ${varName}_raw.equals("1");\n`;
      } else if (p.type === 'double') {
        parsingCode += `        double ${varName} = scanner.nextDouble();\n`;
      } else if (p.type === 'int_array') {
        parsingCode += `        List<Integer> list_${varName} = new ArrayList<>();\n        String tok_${varName} = scanner.next();\n        if (tok_${varName}.startsWith("[")) {\n            StringBuilder sb = new StringBuilder(tok_${varName});\n            while (!sb.toString().endsWith("]") && scanner.hasNext()) sb.append(" ").append(scanner.next());\n            String clean = sb.toString().replaceAll("[\\[\\],]", " ").trim();\n            for (String part : clean.split("\\\\s+")) { if (!part.isEmpty()) list_${varName}.add(Integer.parseInt(part)); }\n        } else {\n            int n = Integer.parseInt(tok_${varName});\n            for (int i = 0; i < n; i++) list_${varName}.add(scanner.nextInt());\n        }\n        int[] ${varName} = new int[list_${varName}.size()];\n        for (int i = 0; i < list_${varName}.size(); i++) ${varName}[i] = list_${varName}.get(i);\n`;
      } else if (p.type === 'string_array') {
        parsingCode += `        int n_${varName} = scanner.nextInt();\n        String[] ${varName} = new String[n_${varName}];\n        for (int i = 0; i < n_${varName}; i++) ${varName}[i] = scanner.next();\n`;
      }
    });

    let printingCode = '';
    if (returnType === 'boolean') {
      printingCode = `        System.out.println(ans ? "true" : "false");`;
    } else if (returnType === 'int_array') {
      printingCode = `        if (ans != null) {\n            for (int i = 0; i < ans.length; i++) System.out.print(ans[i] + (i + 1 == ans.length ? "" : " "));\n            System.out.println();\n        }`;
    } else if (returnType === 'string_array') {
      printingCode = `        if (ans != null) {\n            for (int i = 0; i < ans.length; i++) System.out.print(ans[i] + (i + 1 == ans.length ? "" : " "));\n            System.out.println();\n        }`;
    } else if (returnType !== 'void') {
      printingCode = `        System.out.println(ans);`;
    }

    const driver = `
public class Main {
    public static void main(String[] args) throws Exception {
        Scanner scanner = new Scanner(System.in);
        if (!scanner.hasNext()) return;
${parsingCode}
        Solution solution = new Solution();
        var ans = solution.${methodName}(${argNames.join(', ')});
${printingCode}
    }
}
`;
    return { headers, driver };
  }

  if (upperLang === 'JAVASCRIPT') {
    const headers = '';

    let parsingCode = '';
    const argNames = [];

    parameters.forEach((p) => {
      const varName = p.name;
      argNames.push(varName);

      if (p.type === 'int') {
        parsingCode += `    const ${varName} = parseInt(nextToken(), 10);\n`;
      } else if (p.type === 'string') {
        parsingCode += `    let ${varName} = nextToken();\n    if ((${varName}.startsWith('"') && ${varName}.endsWith('"')) || (${varName}.startsWith("'") && ${varName}.endsWith("'"))) ${varName} = ${varName}.slice(1, -1);\n`;
      } else if (p.type === 'boolean') {
        parsingCode += `    const raw_${varName} = nextToken().toLowerCase();\n    const ${varName} = raw_${varName} === 'true' || raw_${varName} === '1';\n`;
      } else if (p.type === 'double') {
        parsingCode += `    const ${varName} = parseFloat(nextToken());\n`;
      } else if (p.type === 'int_array') {
        parsingCode += `    let ${varName} = [];\n    let tok_${varName} = nextToken();\n    if (tok_${varName}.startsWith('[')) {\n        let buf = tok_${varName};\n        while (!buf.endsWith(']') && idx < tokens.length) buf += ' ' + nextToken();\n        try { ${varName} = JSON.parse(buf); } catch (e) { ${varName} = buf.replace(/[\\[\\],]/g, ' ').trim().split(/\\s+/).map(x => parseInt(x, 10)); }\n    } else if (tok_${varName}) {\n        const n = parseInt(tok_${varName}, 10);\n        for (let i = 0; i < n; i++) ${varName}.push(parseInt(nextToken(), 10));\n    }\n`;
      } else if (p.type === 'string_array') {
        parsingCode += `    let ${varName} = [];\n    const n_${varName} = parseInt(nextToken(), 10);\n    for (let i = 0; i < n_${varName}; i++) ${varName}.push(nextToken());\n`;
      }
    });

    const driver = `
(function() {
    const fs = require('fs');
    const raw = fs.readFileSync(0, 'utf-8').trim();
    if (!raw) return;
    const tokens = raw.split(/\\s+/);
    let idx = 0;
    function nextToken() {
        return idx < tokens.length ? tokens[idx++] : "";
    }

${parsingCode}
    let ans;
    if (typeof Solution === 'function') {
        const sol = new Solution();
        if (typeof sol.${methodName} === 'function') {
            ans = sol.${methodName}(${argNames.join(', ')});
        }
    } else if (typeof ${methodName} === 'function') {
        ans = ${methodName}(${argNames.join(', ')});
    }

    if (typeof ans === 'boolean') {
        console.log(ans ? 'true' : 'false');
    } else if (Array.isArray(ans)) {
        console.log(ans.join(' '));
    } else if (ans !== undefined) {
        console.log(ans);
    }
})();
`;
    return { headers, driver };
  }

  return { headers: '', driver: '' };
}

module.exports = {
  SUPPORTED_TYPES,
  normalizeType,
  isValidIdentifier,
  validateExecutionConfig,
  generateStarterCode,
  generateDynamicDriver
};
