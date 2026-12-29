import { useState, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { TeacherLayout } from '../../components/teacher/TeacherLayout'
import { api } from '../../services/api'

interface TestCaseItem {
  id: string
  input: string
  expectedOutput: string
  visibility: 'Public' | 'Hidden'
}

export type SupportedType = 'int' | 'boolean' | 'string' | 'int[]' | 'string[]'
export type ReturnTypeOption = SupportedType | 'void'

export interface ParameterItem {
  id: string
  name: string
  type: SupportedType
}

const SUPPORTED_PARAM_TYPES: { value: SupportedType; label: string }[] = [
  { value: 'int', label: 'int (Integer)' },
  { value: 'boolean', label: 'boolean (True / False)' },
  { value: 'string', label: 'string (Text)' },
  { value: 'int[]', label: 'int[] (Array of Integers)' },
  { value: 'string[]', label: 'string[] (Array of Strings)' }
]

const RETURN_TYPES: { value: ReturnTypeOption; label: string }[] = [
  { value: 'int', label: 'int (Integer)' },
  { value: 'boolean', label: 'boolean (True / False)' },
  { value: 'string', label: 'string (Text)' },
  { value: 'int[]', label: 'int[] (Array of Integers)' },
  { value: 'string[]', label: 'string[] (Array of Strings)' },
  { value: 'void', label: 'void (No return value)' }
]

function toCppType(t: ReturnTypeOption): string {
  switch (t) {
    case 'int': return 'int'
    case 'boolean': return 'bool'
    case 'string': return 'string'
    case 'int[]': return 'vector<int>'
    case 'string[]': return 'vector<string>'
    case 'void': return 'void'
    default: return 'auto'
  }
}

function toJavaType(t: ReturnTypeOption): string {
  switch (t) {
    case 'int': return 'int'
    case 'boolean': return 'boolean'
    case 'string': return 'String'
    case 'int[]': return 'int[]'
    case 'string[]': return 'String[]'
    case 'void': return 'void'
    default: return 'Object'
  }
}

function toPyType(t: ReturnTypeOption): string {
  switch (t) {
    case 'int': return 'int'
    case 'boolean': return 'bool'
    case 'string': return 'str'
    case 'int[]': return 'List[int]'
    case 'string[]': return 'List[str]'
    case 'void': return 'None'
    default: return 'Any'
  }
}

const STANDARD_TOPICS = [
  'Arrays',
  'Strings',
  'Hashing',
  'Linked Lists',
  'Binary Search',
  'Sorting',
  'Trees',
  'Dynamic Programming',
  'Graphs',
]

export function CreateProblem() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy')
  const [topic, setTopic] = useState('Arrays')
  const [tagsInput, setTagsInput] = useState('Arrays, Algorithms')
  const [description, setDescription] = useState('')
  const [constraints, setConstraints] = useState('')
  const [inputFormat, setInputFormat] = useState('')
  const [outputFormat, setOutputFormat] = useState('')
  const [exampleInput, setExampleInput] = useState('')
  const [exampleOutput, setExampleOutput] = useState('')
  const [explanation, setExplanation] = useState('')
  const [isPublished, setIsPublished] = useState(true)
  const [loading, setLoading] = useState(false)

  // Execution Engine & Dynamic Driver Configuration
  const [executionType, setExecutionType] = useState<'FUNCTION' | 'STANDARD_IO'>('FUNCTION')
  const [methodName, setMethodName] = useState('solve')
  const [returnType, setReturnType] = useState<ReturnTypeOption>('boolean')
  const [parameters, setParameters] = useState<ParameterItem[]>([
    { id: '1', name: 'nums', type: 'int[]' },
    { id: '2', name: 'target', type: 'int' }
  ])
  const [previewLang, setPreviewLang] = useState<'cpp' | 'python' | 'java' | 'javascript'>('cpp')

  // Progressive Hints
  const [hints, setHints] = useState<string[]>([
    '',
  ])

  // Editorial & Solution Walkthrough
  const [approach, setApproach] = useState('')
  const [algorithm, setAlgorithm] = useState('')
  const [timeComplexity, setTimeComplexity] = useState('O(N)')
  const [spaceComplexity, setSpaceComplexity] = useState('O(1)')
  const [exampleWalkthrough, setExampleWalkthrough] = useState('')

  const [testCases, setTestCases] = useState<TestCaseItem[]>([
    { id: '1', input: '2 7 11 15\n9', expectedOutput: '0 1', visibility: 'Public' },
    { id: '2', input: '3 3\n6', expectedOutput: '0 1', visibility: 'Hidden' },
  ])

  const [toast, setToast] = useState('')

  const addParameter = () => {
    setParameters([
      ...parameters,
      { id: Date.now().toString(), name: `arg${parameters.length + 1}`, type: 'int' }
    ])
  }

  const updateParameter = (id: string, field: 'name' | 'type', value: any) => {
    setParameters(parameters.map(p => p.id === id ? { ...p, [field]: value } : p))
  }

  const removeParameter = (id: string) => {
    setParameters(parameters.filter(p => p.id !== id))
  }

  const generateClientStarterCode = (lang: 'cpp' | 'python' | 'java' | 'javascript'): string => {
    if (executionType === 'STANDARD_IO') {
      switch (lang) {
        case 'cpp':
          return `#include <iostream>\nusing namespace std;\n\nint main() {\n    // Read input from standard input (cin)\n    // Print output to standard output (cout)\n    return 0;\n}\n`
        case 'python':
          return `import sys\n\ndef main():\n    # Read input from sys.stdin\n    # Print output using print()\n    pass\n\nif __name__ == '__main__':\n    main()\n`
        case 'java':
          return `import java.util.Scanner;\n\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        // Read input and print output\n    }\n}\n`
        case 'javascript':
          return `const fs = require('fs');\n\nfunction main() {\n    const input = fs.readFileSync(0, 'utf-8');\n    // Process input and output\n}\n\nmain();\n`
      }
    }

    // FUNCTION mode
    const cleanMethod = methodName.trim() || 'solve'
    switch (lang) {
      case 'cpp': {
        const cppParams = parameters.map(p => {
          const cppType = toCppType(p.type)
          const isRef = p.type === 'string' || p.type.endsWith('[]')
          return `${cppType}${isRef ? '& ' : ' '}${p.name || 'arg'}`
        }).join(', ')
        return `class Solution {\npublic:\n    ${toCppType(returnType)} ${cleanMethod}(${cppParams}) {\n        // Write your solution here\n    }\n};\n`
      }
      case 'python': {
        const pyParams = ['self', ...parameters.map(p => `${p.name || 'arg'}: ${toPyType(p.type)}`)].join(', ')
        return `class Solution:\n    def ${cleanMethod}(${pyParams}) -> ${toPyType(returnType)}:\n        # Write your solution here\n        pass\n`
      }
      case 'java': {
        const javaParams = parameters.map(p => `${toJavaType(p.type)} ${p.name || 'arg'}`).join(', ')
        return `class Solution {\n    public ${toJavaType(returnType)} ${cleanMethod}(${javaParams}) {\n        // Write your solution here\n    }\n}\n`
      }
      case 'javascript': {
        const jsParams = parameters.map(p => p.name || 'arg').join(', ')
        return `class Solution {\n    /**\n${parameters.map(p => `     * @param {${p.type}} ${p.name || 'arg'}\n`).join('')}     * @return {${returnType}}\n     */\n    ${cleanMethod}(${jsParams}) {\n        // Write your solution here\n    }\n}\n`
      }
    }
  }

  const addHint = () => {
    setHints([...hints, ''])
  }

  const updateHint = (index: number, val: string) => {
    setHints(hints.map((h, i) => (i === index ? val : h)))
  }

  const removeHint = (index: number) => {
    setHints(hints.filter((_, i) => i !== index))
  }

  const addTestCase = () => {
    setTestCases([
      ...testCases,
      { id: Date.now().toString(), input: '', expectedOutput: '', visibility: 'Hidden' },
    ])
  }

  const removeTestCase = (id: string) => {
    setTestCases(testCases.filter((tc) => tc.id !== id))
  }

  const updateTestCase = (id: string, field: keyof TestCaseItem, value: string) => {
    setTestCases(
      testCases.map((tc) => (tc.id === id ? { ...tc, [field]: value } : tc))
    )
  }

  const handleSubmit = async (e: FormEvent, isDraft = false) => {
    e.preventDefault()
    if (!title || !description) {
      setToast('⚠️ Please provide at least Problem Title and Description.')
      setTimeout(() => setToast(''), 3000)
      return
    }

    if (executionType === 'FUNCTION') {
      const validIdent = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/
      if (!methodName.trim() || !validIdent.test(methodName.trim())) {
        setToast('⚠️ Method name must be a valid identifier (e.g. solve, isAnagram, twoSum).')
        setTimeout(() => setToast(''), 4000)
        return
      }
      for (const p of parameters) {
        if (!p.name.trim() || !validIdent.test(p.name.trim())) {
          setToast(`⚠️ Parameter name "${p.name}" is invalid. Must be a valid identifier.`)
          setTimeout(() => setToast(''), 4000)
          return
        }
      }
    }

    setLoading(true)
    try {
      const formattedDescription = description +
        (inputFormat ? `\n\n**Input Format:**\n${inputFormat}` : '') +
        (outputFormat ? `\n\n**Output Format:**\n${outputFormat}` : '')

      const tagsArray = tagsInput.split(',').map((t) => t.trim()).filter(Boolean)
      const validHints = hints.map((h) => h.trim()).filter(Boolean)
      const algorithmSteps = algorithm.split('\n').map((s) => s.trim()).filter(Boolean)

      const editorialPayload = (approach || algorithmSteps.length > 0 || exampleWalkthrough) ? {
        approach: approach.trim(),
        algorithm: algorithmSteps,
        timeComplexity: timeComplexity.trim() || 'O(N)',
        spaceComplexity: spaceComplexity.trim() || 'O(1)',
        exampleWalkthrough: exampleWalkthrough.trim()
      } : null

      const dynamicStarterCode = {
        cpp: generateClientStarterCode('cpp'),
        python: generateClientStarterCode('python'),
        java: generateClientStarterCode('java'),
        javascript: generateClientStarterCode('javascript')
      }

      const executionConfig = executionType === 'FUNCTION' ? {
        executionType: 'FUNCTION',
        functionSignature: {
          methodName: methodName.trim(),
          returnType,
          parameters: parameters.map(p => ({
            name: p.name.trim(),
            type: p.type
          }))
        }
      } : {
        executionType: 'STANDARD_IO'
      }

      const problemPayload = {
        title,
        description: formattedDescription,
        difficulty: difficulty.toUpperCase(),
        category: topic,
        tags: tagsArray.length > 0 ? tagsArray : [topic],
        constraints: constraints.split('\n').filter(Boolean),
        examples: exampleInput || exampleOutput ? [{ input: exampleInput, output: exampleOutput, explanation }] : [],
        hints: validHints,
        editorial: editorialPayload,
        executionConfig,
        starterCode: dynamicStarterCode,
        isPublished: isDraft ? false : isPublished
      }

      const res = await api.createProblem(problemPayload)

      if (!res.success) {
        setToast(`⚠️ ${res.message || 'Failed to create problem on server.'}`)
        setTimeout(() => setToast(''), 4000)
        return
      }

      const createdProblemId = res.data?.problem?.id || res.data?.id
      if (createdProblemId && testCases.length > 0) {
        for (const tc of testCases) {
          if (tc.input && tc.expectedOutput) {
            await api.createTestCase(createdProblemId, {
              input: tc.input,
              expectedOutput: tc.expectedOutput,
              isSample: tc.visibility === 'Public',
              isHidden: tc.visibility === 'Hidden',
              explanation: explanation || undefined
            })
          }
        }
      }

      setToast(isDraft ? '💾 Draft saved successfully!' : '🚀 Problem published successfully!')
      setTimeout(() => {
        navigate('/teacher/problems')
      }, 1000)
    } catch (err: any) {
      setToast('⚠️ Failed to connect to server.')
      setTimeout(() => setToast(''), 3000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <TeacherLayout title="Create New Problem">
      {toast && (
        <div className="tch-toast-container">
          <div className="tch-toast">
            <span>{toast}</span>
          </div>
        </div>
      )}

      <form onSubmit={(e) => handleSubmit(e, false)} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Basic Information */}
        <div className="tch-card">
          <h2 className="tch-card-title">📝 Problem Metadata & Categorization</h2>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Problem Title *</label>
              <input
                type="text"
                className="tch-input"
                placeholder="e.g. Valid Anagram"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Difficulty *</label>
              <select
                className="tch-select"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as any)}
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Primary Topic *</label>
              <select
                className="tch-select"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              >
                {STANDARD_TOPICS.map((top) => (
                  <option key={top} value={top}>{top}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Topic Tags (Comma-separated)</label>
            <input
              type="text"
              className="tch-input"
              placeholder="e.g. Arrays, Hash Table, Algorithms"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Problem Description *</label>
            <textarea
              className="tch-textarea"
              rows={5}
              placeholder="Describe the problem statement, context, and goals..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Input Format</label>
              <textarea
                className="tch-textarea"
                rows={3}
                placeholder="Line 1: space-separated integers..."
                value={inputFormat}
                onChange={(e) => setInputFormat(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Output Format</label>
              <textarea
                className="tch-textarea"
                rows={3}
                placeholder="Single integer result..."
                value={outputFormat}
                onChange={(e) => setOutputFormat(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Constraints</label>
            <input
              type="text"
              className="tch-input"
              placeholder="e.g. 1 <= nums.length <= 10^5"
              value={constraints}
              onChange={(e) => setConstraints(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Example Input</label>
              <textarea
                className="tch-textarea"
                rows={3}
                placeholder="Sample input data..."
                value={exampleInput}
                onChange={(e) => setExampleInput(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Example Output</label>
              <textarea
                className="tch-textarea"
                rows={3}
                placeholder="Sample output data..."
                value={exampleOutput}
                onChange={(e) => setExampleOutput(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Explanation</label>
              <textarea
                className="tch-textarea"
                rows={3}
                placeholder="Why this sample output is correct..."
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Execution Engine & Function Signature */}
        <div className="tch-card">
          <div className="tch-card-header">
            <div>
              <h2 className="tch-card-title">⚙️ Execution Engine & Function Signature</h2>
              <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--color-muted)' }}>
                Configure how student code is executed. In Function-Based mode, CampusCode automatically synthesizes backend drivers and test harnesses for all 4 languages.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Mode Selector */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '8px' }}>
                Execution Paradigm *
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div
                  onClick={() => setExecutionType('FUNCTION')}
                  style={{
                    padding: '12px 16px',
                    borderRadius: '8px',
                    border: executionType === 'FUNCTION' ? '2px solid var(--cc-signal)' : '1px solid var(--color-border)',
                    background: executionType === 'FUNCTION' ? 'color-mix(in oklab, var(--cc-signal) 10%, transparent)' : 'var(--color-bg)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, color: 'var(--cc-foreground)', fontSize: '13px' }}>
                    <input
                      type="radio"
                      name="executionType"
                      checked={executionType === 'FUNCTION'}
                      onChange={() => setExecutionType('FUNCTION')}
                    />
                    <span>⚡ Function-Based (LeetCode Style)</span>
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--color-muted)', marginTop: '6px', marginLeft: '24px' }}>
                    Student writes a method inside <code>class Solution</code>. Multi-language drivers parse stdin and format stdout automatically.
                  </div>
                </div>

                <div
                  onClick={() => setExecutionType('STANDARD_IO')}
                  style={{
                    padding: '12px 16px',
                    borderRadius: '8px',
                    border: executionType === 'STANDARD_IO' ? '2px solid var(--cc-signal)' : '1px solid var(--color-border)',
                    background: executionType === 'STANDARD_IO' ? 'color-mix(in oklab, var(--cc-signal) 10%, transparent)' : 'var(--color-bg)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, color: 'var(--cc-foreground)', fontSize: '13px' }}>
                    <input
                      type="radio"
                      name="executionType"
                      checked={executionType === 'STANDARD_IO'}
                      onChange={() => setExecutionType('STANDARD_IO')}
                    />
                    <span>🖥️ Standard I/O (Competitive Programming)</span>
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--color-muted)', marginTop: '6px', marginLeft: '24px' }}>
                    Student writes a standalone program with <code>main()</code> reading from standard input and printing to standard output.
                  </div>
                </div>
              </div>
            </div>

            {executionType === 'FUNCTION' && (
              <>
                {/* Method Name & Return Type */}
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>
                      Method / Function Name *
                    </label>
                    <input
                      type="text"
                      className="tch-input"
                      placeholder="e.g. solve, isAnagram, twoSum, lengthOfLongestSubstring"
                      value={methodName}
                      onChange={(e) => setMethodName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>
                      Return Type *
                    </label>
                    <select
                      className="tch-select"
                      value={returnType}
                      onChange={(e) => setReturnType(e.target.value as any)}
                    >
                      {RETURN_TYPES.map(rt => (
                        <option key={rt.value} value={rt.value}>{rt.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Parameters Section */}
                <div style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: '8px', padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--cc-foreground)' }}>
                      Function Parameters ({parameters.length})
                    </span>
                    <button
                      type="button"
                      className="tch-btn tch-btn-ghost"
                      style={{ padding: '4px 10px', fontSize: '12px' }}
                      onClick={addParameter}
                    >
                      + Add Parameter
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {parameters.map((param, pIdx) => (
                      <div key={param.id} style={{ display: 'grid', gridTemplateColumns: '2fr 2fr auto', gap: '10px', alignItems: 'center' }}>
                        <div>
                          <input
                            type="text"
                            className="tch-input"
                            style={{ fontSize: '12px' }}
                            placeholder={`Parameter #${pIdx + 1} name (e.g. s, nums)`}
                            value={param.name}
                            onChange={(e) => updateParameter(param.id, 'name', e.target.value)}
                          />
                        </div>
                        <div>
                          <select
                            className="tch-select"
                            style={{ fontSize: '12px' }}
                            value={param.type}
                            onChange={(e) => updateParameter(param.id, 'type', e.target.value)}
                          >
                            {SUPPORTED_PARAM_TYPES.map(pt => (
                              <option key={pt.value} value={pt.value}>{pt.label}</option>
                            ))}
                          </select>
                        </div>
                        <button
                          type="button"
                          className="tch-btn tch-btn-danger"
                          style={{ padding: '6px 10px', fontSize: '12px' }}
                          onClick={() => removeParameter(param.id)}
                          title="Remove parameter"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    {parameters.length === 0 && (
                      <div style={{ fontSize: '12px', color: 'var(--color-muted)', fontStyle: 'italic', padding: '8px 0' }}>
                        No parameters configured (takes 0 arguments).
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Live Starter Code Preview */}
            <div style={{ marginTop: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--cc-foreground)' }}>
                  💻 Live Starter Code Preview
                </span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {(['cpp', 'python', 'java', 'javascript'] as const).map(l => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setPreviewLang(l)}
                      style={{
                        padding: '3px 8px',
                        fontSize: '11px',
                        borderRadius: '4px',
                        border: 'none',
                        cursor: 'pointer',
                        background: previewLang === l ? 'var(--cc-signal)' : 'var(--cc-surface)',
                        color: previewLang === l ? 'var(--cc-signal-foreground)' : 'var(--color-muted)',
                        fontWeight: previewLang === l ? 700 : 400
                      }}
                    >
                      {l === 'cpp' ? 'C++' : l === 'python' ? 'Python' : l === 'java' ? 'Java' : 'JavaScript'}
                    </button>
                  ))}
                </div>
              </div>

              <pre
                style={{
                  background: 'var(--cc-editor)',
                  border: '1px solid var(--cc-editor-line)',
                  borderRadius: '4px',
                  padding: '14px',
                  fontFamily: 'var(--font-mono, monospace)',
                  fontSize: '12px',
                  color: 'var(--cc-editor-fg)',
                  overflowX: 'auto',
                  margin: 0,
                  whiteSpace: 'pre'
                }}
              >
                {generateClientStarterCode(previewLang)}
              </pre>
            </div>
          </div>
        </div>

        {/* Progressive Hints Management */}
        <div className="tch-card">
          <div className="tch-card-header">
            <div>
              <h2 className="tch-card-title">💡 Progressive Learning Hints</h2>
              <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--color-muted)' }}>
                Hints unlock sequentially for students without spoiling the answer.
              </p>
            </div>
            <button
              type="button"
              className="tch-btn tch-btn-ghost"
              onClick={addHint}
            >
              + Add Hint
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {hints.map((hint, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--color-muted)', width: '65px' }}>
                  Hint #{idx + 1}
                </span>
                <input
                  type="text"
                  className="tch-input"
                  style={{ flex: 1 }}
                  placeholder={`e.g. Try sorting the array or using a hash map for O(N) lookup...`}
                  value={hint}
                  onChange={(e) => updateHint(idx, e.target.value)}
                />
                {hints.length > 1 && (
                  <button
                    type="button"
                    className="tch-btn tch-btn-danger"
                    style={{ padding: '6px 10px', fontSize: '12px' }}
                    onClick={() => removeHint(idx)}
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Editorial & Solution Analysis */}
        <div className="tch-card">
          <h2 className="tch-card-title">📖 Curriculum Editorial & Approach Analysis</h2>
          <p style={{ margin: '0 0 16px', fontSize: '12px', color: 'var(--color-muted)' }}>
            Provide in-depth algorithmic steps and formal complexity guarantees for the Editorial tab.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Intuition & Approach Overview</label>
              <textarea
                className="tch-textarea"
                rows={3}
                placeholder="Explain the intuition behind the optimal approach..."
                value={approach}
                onChange={(e) => setApproach(e.target.value)}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Algorithm Steps (One step per line)</label>
              <textarea
                className="tch-textarea"
                rows={4}
                placeholder="Step 1: Initialize hash map\nStep 2: Iterate over input array\nStep 3: Return matching indices"
                value={algorithm}
                onChange={(e) => setAlgorithm(e.target.value)}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Time Complexity</label>
                <input
                  type="text"
                  className="tch-input"
                  placeholder="e.g. O(N) or O(log N)"
                  value={timeComplexity}
                  onChange={(e) => setTimeComplexity(e.target.value)}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Space Complexity</label>
                <input
                  type="text"
                  className="tch-input"
                  placeholder="e.g. O(1) or O(N)"
                  value={spaceComplexity}
                  onChange={(e) => setSpaceComplexity(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Example Walkthrough</label>
              <textarea
                className="tch-textarea"
                rows={3}
                placeholder="Step-by-step trace of how the algorithm evaluates sample inputs..."
                value={exampleWalkthrough}
                onChange={(e) => setExampleWalkthrough(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Test Case Management */}
        <div className="tch-card">
          <div className="tch-card-header">
            <div>
              <h2 className="tch-card-title">🧪 Test Case Suite (Sample & Hidden Cases)</h2>
              <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--color-muted)' }}>
                Hidden test cases are strictly verified by Judge0 and never revealed to students.
              </p>
              <div style={{ marginTop: '8px', fontSize: '11.5px', color: 'var(--cc-signal-ink)', background: 'rgba(56, 189, 248, 0.08)', padding: '6px 10px', borderRadius: '4px', border: '1px solid rgba(56, 189, 248, 0.15)' }}>
                💡 <strong>Input Format Tip:</strong> For Function-Based mode, provide parameter values in sequential order (separated by spaces or newlines). Arrays can be written as JSON <code>[1, 2, 3]</code> or size-prefixed <code>3 1 2 3</code>. Strings with spaces should be quoted. Expected output should match return value (e.g. <code>true</code>, <code>false</code>, <code>[0, 1]</code>, <code>42</code>).
              </div>
            </div>
            <button
              type="button"
              className="tch-btn tch-btn-ghost"
              onClick={addTestCase}
            >
              + Add Test Case
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {testCases.map((tc, idx) => (
              <div
                key={tc.id}
                style={{
                  background: 'var(--color-bg)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px',
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, fontSize: '13px', color: 'var(--cc-foreground)' }}>
                    Test Case #{idx + 1}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={tc.visibility === 'Hidden'}
                        onChange={(e) =>
                          updateTestCase(tc.id, 'visibility', e.target.checked ? 'Hidden' : 'Public')
                        }
                      />
                      {tc.visibility === 'Hidden' ? '🔒 Hidden Case (Evaluation Only)' : '👁️ Public Sample (Run Code)'}
                    </label>
                    {testCases.length > 1 && (
                      <button
                        type="button"
                        className="tch-btn tch-btn-danger"
                        style={{ padding: '2px 6px', fontSize: '11px' }}
                        onClick={() => removeTestCase(tc.id)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: 'var(--color-muted)', marginBottom: '4px' }}>Input</label>
                    <textarea
                      className="tch-textarea"
                      rows={2}
                      style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
                      value={tc.input}
                      onChange={(e) => updateTestCase(tc.id, 'input', e.target.value)}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: 'var(--color-muted)', marginBottom: '4px' }}>Expected Output</label>
                    <textarea
                      className="tch-textarea"
                      rows={2}
                      style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
                      value={tc.expectedOutput}
                      onChange={(e) => updateTestCase(tc.id, 'expectedOutput', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Publication Status & Submit Actions */}
        <div className="tch-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              Publish to Student Problem Library Immediately
            </label>
            <div style={{ fontSize: '11.5px', color: 'var(--color-muted)', marginTop: '2px' }}>
              Unpublished problems remain saved as drafts accessible only in the Teacher Panel.
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              type="button"
              className="tch-btn tch-btn-ghost"
              onClick={() => navigate('/teacher/problems')}
            >
              Cancel
            </button>
            <button
              type="button"
              className="tch-btn tch-btn-ghost"
              disabled={loading}
              onClick={(e) => handleSubmit(e, true)}
            >
              💾 Save Draft
            </button>
            <button type="submit" className="tch-btn tch-btn-primary" disabled={loading}>
              {loading ? 'Saving...' : '🚀 Publish Problem'}
            </button>
          </div>
        </div>
      </form>
    </TeacherLayout>
  )
}
