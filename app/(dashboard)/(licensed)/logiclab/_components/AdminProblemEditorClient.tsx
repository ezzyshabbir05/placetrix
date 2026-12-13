"use client"

import { seedProblemsAction, updateProblemAction } from "../actions"
import React, { useState, useRef } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Code2,
  Upload,
  FileText,
  Check,
  X,
  Copy,
  ChevronDown,
  Loader2,
  Wand2,
  AlertCircle,
} from "lucide-react"
import { toast } from "sonner"
import { startNavigationProgress } from "@/components/ui/navigation-progress"
import { generateTemplatesFromSignature, FunctionSignature } from "@/lib/generator/templateGenerator"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

const Editor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => <Skeleton className="h-full min-h-[360px] w-full rounded-none" />,
})

const LANGUAGES = [
  { id: 71, name: "Python", value: "python" },
  { id: 63, name: "JavaScript", value: "javascript" },
  { id: 54, name: "C++", value: "cpp" },
  { id: 62, name: "Java", value: "java" },
]

const SIGNATURE_TYPES = [
  "int",
  "int[]",
  "int[][]",
  "long",
  "double",
  "boolean",
  "String",
  "String[]",
  "char[][]",
  "List<Integer>",
  "List<String>",
  "List<List<Integer>>",
  "List<List<String>>",
  "ListNode",
  "TreeNode",
  "Node",
]

const RETURN_SIGNATURE_TYPES = [...SIGNATURE_TYPES, "void"]

const DEFAULT_BOILERPLATES: Record<string, string> = {
  "71": `from typing import List\n\nclass Solution:\n    def solve(self, nums: List[int]) -> int:\n        # Write your code here\n        pass\n`,
  "63": `class Solution {\n    solve(nums) {\n        // Write your code here\n    }\n}\nmodule.exports = Solution;\n`,
  "54": `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    int solve(vector<int>& nums) {\n        // Write your code here\n        return 0;\n    }\n};\n`,
  "62": `class Solution {\n    public int solve(int[] nums) {\n        // Write your code here\n        return 0;\n    }\n}\n`,
}

const DEFAULT_DRIVERS: Record<string, string> = {
  "71": `# === Driver Code (hidden from student) ===\nimport sys, json\nif __name__ == "__main__":\n    input_data = sys.stdin.read().strip().splitlines()\n    nums = json.loads(input_data[0]) if input_data else []\n    sol = Solution()\n    result = sol.solve(nums)\n    print(json.dumps(result))\n`,
  "63": `// === Driver Code (hidden from student) ===\nconst fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim().split('\\n');\nconst nums = JSON.parse(input[0] || '[]');\nconst sol = new Solution();\nconst result = sol.solve(nums);\nconsole.log(JSON.stringify(result));\n`,
  "54": `// === Driver Code (hidden from student) ===\n#include <iostream>\n#include <sstream>\nint main() {\n    string line;\n    getline(cin, line);\n    vector<int> nums;\n    stringstream ss(line.substr(1, line.size()-2));\n    string token;\n    while(getline(ss, token, ',')) nums.push_back(stoi(token));\n    Solution sol;\n    cout << sol.solve(nums) << endl;\n    return 0;\n}\n`,
  "62": `// === Driver Code (hidden from student) ===\nimport java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String line = sc.nextLine().trim();\n        line = line.substring(1, line.length()-1);\n        String[] parts = line.isEmpty() ? new String[0] : line.split(",");\n        int[] nums = new int[parts.length];\n        for(int i=0;i<parts.length;i++) nums[i]=Integer.parseInt(parts[i].trim());\n        Solution sol = new Solution();\n        System.out.println(sol.solve(nums));\n    }\n}\n`,
}

interface TestCase {
  input: string
  expected_output: string
  is_sample: boolean
}

interface ParsedProblem {
  number?: number
  title: string
  description: string
  difficulty: "Easy" | "Medium" | "Hard"
  tags: string[]
  time_limit: number
  memory_limit: number
  boilerplates: Record<string, string>
  driver_codes: Record<string, string>
  test_cases: TestCase[]
  isValid: boolean
  errors: string[]
}

// ── CUSTOM RFC 4180 COMPLIANT CSV PARSER ──
function parseCSV(text: string): Record<string, string>[] {
  const lines: string[][] = []
  let row: string[] = []
  let inQuotes = false
  let currentVal = ""

  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    const nextChar = text[i + 1]

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentVal += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (char === "," && !inQuotes) {
      row.push(currentVal)
      currentVal = ""
    } else if ((char === "\r" || char === "\n") && !inQuotes) {
      if (char === "\r" && nextChar === "\n") i++
      row.push(currentVal)
      if (row.length > 0 && !(row.length === 1 && row[0] === "")) {
        lines.push(row)
      }
      row = []
      currentVal = ""
    } else {
      currentVal += char
    }
  }

  if (row.length > 0 || currentVal !== "") {
    row.push(currentVal)
    lines.push(row)
  }

  if (lines.length === 0) return []

  const headers = lines[0].map((h) => h.trim().toLowerCase())
  const results: Record<string, string>[] = []

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i]
    const obj: Record<string, string> = {}
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j]] = values[j] !== undefined ? values[j].trim() : ""
    }
    results.push(obj)
  }

  return results
}

// ── SCHEMATIC FIELD VALIDATOR FOR BULK PROBLEMS ──
const validateProblems = (rawProblems: any[]): ParsedProblem[] => {
  return rawProblems.map((p) => {
    const errors: string[] = []
    const title = (p.title || "").trim()
    const description = (p.description || "").trim()

    let difficulty: "Easy" | "Medium" | "Hard" = "Easy"
    if (p.difficulty) {
      const diffUpper = String(p.difficulty).trim().toUpperCase()
      if (diffUpper === "EASY" || diffUpper === "MEDIUM" || diffUpper === "HARD") {
        difficulty = (diffUpper.charAt(0) + diffUpper.slice(1).toLowerCase()) as any
      } else {
        errors.push(`Difficulty must be Easy, Medium, or Hard (got: ${p.difficulty})`)
      }
    }

    let tags: string[] = []
    if (Array.isArray(p.tags)) {
      tags = p.tags.map((t: any) => String(t).trim()).filter(Boolean)
    } else if (typeof p.tags === "string") {
      tags = p.tags.split(/[;,]/).map((t: string) => t.trim()).filter(Boolean)
    }

    const time_limit = parseFloat(p.time_limit) || 2.0
    if (isNaN(time_limit) || time_limit <= 0) errors.push("Time limit must be > 0s")

    const memory_limit = parseInt(p.memory_limit) || 256
    if (isNaN(memory_limit) || memory_limit <= 0) errors.push("Memory limit must be > 0 MB")

    let boilerplates: Record<string, string> = { ...DEFAULT_BOILERPLATES }
    if (p.boilerplates) {
      try {
        const parsedBoiler = typeof p.boilerplates === "string" ? JSON.parse(p.boilerplates) : p.boilerplates
        boilerplates = { ...DEFAULT_BOILERPLATES, ...parsedBoiler }
      } catch {
        errors.push("Invalid boilerplates JSON")
      }
    }

    let driver_codes: Record<string, string> = { ...DEFAULT_DRIVERS }
    if (p.driver_codes) {
      try {
        const parsedDriver = typeof p.driver_codes === "string" ? JSON.parse(p.driver_codes) : p.driver_codes
        driver_codes = { ...DEFAULT_DRIVERS, ...parsedDriver }
      } catch {
        errors.push("Invalid driver_codes JSON")
      }
    }

    let test_cases: TestCase[] = []
    if (p.test_cases) {
      try {
        const parsedTCs = typeof p.test_cases === "string" ? JSON.parse(p.test_cases) : p.test_cases
        if (Array.isArray(parsedTCs)) {
          if (parsedTCs.length === 0) errors.push("Must provide at least one test case")
          test_cases = parsedTCs.map((tc: any, tcIdx: number) => {
            const input = String(tc.input || tc.sample_input || "").trim()
            const expected_output = String(tc.expected_output || tc.sample_output || "").trim()
            if (!input) errors.push(`Test case #${tcIdx + 1} has empty input`)
            if (!expected_output) errors.push(`Test case #${tcIdx + 1} has empty output`)
            return { input, expected_output, is_sample: tc.is_sample ?? true }
          })
        } else {
          errors.push("test_cases must be an array")
        }
      } catch {
        errors.push("Invalid test_cases JSON")
      }
    } else {
      const sample_input = String(p.sample_input || p.input || "").trim()
      const sample_output = String(p.sample_output || p.expected_output || "").trim()
      if (sample_input || sample_output) {
        if (!sample_input) errors.push("Sample test case has empty input")
        if (!sample_output) errors.push("Sample test case has empty output")
        test_cases = [{ input: sample_input, expected_output: sample_output, is_sample: true }]
      } else {
        errors.push("Must provide test_cases or sample_input/sample_output")
      }
    }

    if (!title) errors.push("Title is required")
    if (!description) errors.push("Description is required")

    return {
      title,
      description,
      difficulty,
      tags,
      time_limit,
      memory_limit,
      boilerplates,
      driver_codes,
      test_cases,
      isValid: errors.length === 0,
      errors,
    }
  })
}

const JSON_TEMPLATE = `[
  {
    "title": "Two Sum",
    "description": "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
    "difficulty": "Easy",
    "tags": ["Array", "Hash Table"],
    "time_limit": 2.0,
    "memory_limit": 256,
    "test_cases": [
      { "input": "[2,7,11,15]\\n9", "expected_output": "[0,1]", "is_sample": true }
    ]
  }
]`

const CSV_ROBUST_TEMPLATE = `title,description,difficulty,tags,time_limit,memory_limit,test_cases
"Two Sum","Given an array of integers...","Easy","Array;Hash Table",2.0,256,"[{""input"": ""[2,7,11,15]\\n9"", ""expected_output"": ""[0,1]"", ""is_sample"": true}]"`

const CSV_SIMPLE_TEMPLATE = `title,description,difficulty,tags,time_limit,memory_limit,sample_input,sample_output
"Two Sum","Given an array of integers...","Easy","Array;Hash Table",2.0,256,"[2,7,11,15]\\n9","[0,1]"`

export function AdminProblemEditorClient({
  initialProblem,
  isEdit = false,
  embedded = false,
  onSuccess,
}: {
  initialProblem?: any
  isEdit?: boolean
  embedded?: boolean
  onSuccess?: () => void
} = {}) {
  const { resolvedTheme } = useTheme()
  const monacoTheme = resolvedTheme === "light" ? "vs" : "vs-dark"

  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState<"single" | "bulk">("single")
  const [sigOpen, setSigOpen] = useState(false)

  let parsedBoilerplates = initialProblem?.boilerplates || {}
  if (typeof parsedBoilerplates === "string") {
    try { parsedBoilerplates = JSON.parse(parsedBoilerplates) } catch {}
  }
  let parsedDrivers = initialProblem?.driver_codes || {}
  if (typeof parsedDrivers === "string") {
    try { parsedDrivers = JSON.parse(parsedDrivers) } catch {}
  }
  let parsedTestCases = initialProblem?.test_cases || []
  if (typeof parsedTestCases === "string") {
    try { parsedTestCases = JSON.parse(parsedTestCases) } catch {}
  }

  let initialSigName = "twoSum"
  let initialSigReturnType = "int[]"
  let initialSigArgs: Array<{ name: string; type: string }> = [
    { name: "nums", type: "int[]" },
    { name: "target", type: "int" },
  ]

  if (isEdit && parsedBoilerplates["62"]) {
    const match = parsedBoilerplates["62"].match(/public\s+([A-Za-z0-9_\[\]]+)\s+([A-Za-z0-9_]+)\s*\(([^)]*)\)/)
    if (match) {
      initialSigReturnType = match[1]
      initialSigName = match[2]
      const argsStr = match[3]
      if (argsStr.trim()) {
        initialSigArgs = argsStr
          .split(",")
          .map((a: string) => {
            const parts = a.trim().split(/\s+/)
            return { type: parts[0] || "", name: parts[1] || "" }
          })
          .filter((a: any) => a.name)
      } else {
        initialSigArgs = []
      }
    }
  }

  // Signature Generator States
  const [sigName, setSigName] = useState(initialSigName)
  const [sigReturnType, setSigReturnType] = useState(initialSigReturnType)
  const [sigArgs, setSigArgs] = useState<Array<{ name: string; type: string }>>(initialSigArgs)

  const addArg = () => setSigArgs([...sigArgs, { name: "", type: "int" }])
  const removeArg = (idx: number) => setSigArgs(sigArgs.filter((_, i) => i !== idx))
  const updateArg = (idx: number, field: "name" | "type", value: string) =>
    setSigArgs(sigArgs.map((a, i) => (i === idx ? { ...a, [field]: value } : a)))

  // Problem metadata
  const [title, setTitle] = useState(initialProblem?.title || "")
  const [description, setDescription] = useState(initialProblem?.description || "")
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium" | "Hard">(initialProblem?.difficulty || "Easy")
  const [tags, setTags] = useState(Array.isArray(initialProblem?.tags) ? initialProblem.tags.join(", ") : "")
  const [timeLimit, setTimeLimit] = useState<string>(String(initialProblem?.time_limit ?? 2.0))
  const [memoryLimit, setMemoryLimit] = useState<string>(String(initialProblem?.memory_limit ?? 256))

  // Code templates
  const [activeLang, setActiveLang] = useState("71")
  const [editorMode, setEditorMode] = useState<"boilerplate" | "driver">("boilerplate")
  const [boilerplates, setBoilerplates] = useState<Record<string, string>>({
    ...DEFAULT_BOILERPLATES,
    ...parsedBoilerplates,
  })
  const [driverCodes, setDriverCodes] = useState<Record<string, string>>({
    ...DEFAULT_DRIVERS,
    ...parsedDrivers,
  })

  // Test cases
  const [testCases, setTestCases] = useState<TestCase[]>(
    parsedTestCases.length > 0
      ? parsedTestCases
      : [{ input: "", expected_output: "", is_sample: true }]
  )

  const handleGenerateTemplates = () => {
    if (!sigName.trim() || !sigReturnType.trim()) {
      toast.error("Function name and return type are required.")
      return
    }
    if (sigArgs.some((a) => !a.name.trim() || !a.type.trim())) {
      toast.error("All arguments must have a name and type.")
      return
    }
    try {
      const parsed: FunctionSignature = {
        name: sigName.trim(),
        returnType: sigReturnType.trim() as any,
        args: sigArgs.map((a) => ({ name: a.name.trim(), type: a.type.trim() as any })),
      }
      const generated = generateTemplatesFromSignature(parsed)
      setBoilerplates(generated.boilerplates)
      setDriverCodes(generated.driverCodes)
      toast.success("Templates generated!")
      setSigOpen(false)
    } catch (err: any) {
      toast.error("Failed to generate templates: " + err.message)
    }
  }

  // Bulk import states
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [dragActive, setDragActive] = useState(false)
  const [importedFileName, setImportedFileName] = useState("")
  const [parsedProblems, setParsedProblems] = useState<ParsedProblem[]>([])
  const [activeTemplateTab, setActiveTemplateTab] = useState<"json" | "csv_robust" | "csv_simple">("json")

  const addTestCase = () => setTestCases([...testCases, { input: "", expected_output: "", is_sample: false }])
  const removeTestCase = (idx: number) => setTestCases(testCases.filter((_, i) => i !== idx))
  const updateTestCase = (idx: number, field: keyof TestCase, value: any) =>
    setTestCases(testCases.map((tc, i) => (i === idx ? { ...tc, [field]: value } : tc)))

  const handleCopyTemplate = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success("Template copied!")
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(e.type === "dragenter" || e.type === "dragover")
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files?.[0]) processFile(e.dataTransfer.files[0])
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) processFile(e.target.files[0])
  }

  const processFile = (file: File) => {
    const isJSON = file.name.endsWith(".json")
    const isCSV = file.name.endsWith(".csv")
    if (!isJSON && !isCSV) {
      toast.error("Upload a .json or .csv file.")
      return
    }

    setImportedFileName(file.name)
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      if (!text) {
        toast.error("Failed to read file.")
        return
      }
      try {
        const rawProblems = isJSON
          ? (() => { const p = JSON.parse(text); return Array.isArray(p) ? p : [p] })()
          : parseCSV(text)

        const validated = validateProblems(rawProblems)
        setParsedProblems(validated)

        const validCount = validated.filter((p) => p.isValid).length
        if (validCount === validated.length) {
          toast.success(`Parsed ${validated.length} valid problems`)
        } else if (validCount > 0) {
          toast.warning(`${validCount}/${validated.length} problems are valid`)
        } else {
          toast.error("All parsed rows have validation errors.")
        }
      } catch (err: any) {
        toast.error(`Failed to parse file: ${err.message || "Invalid syntax"}`)
      }
    }
    reader.readAsText(file)
  }

  const resetForm = () => {
    setTitle("")
    setDescription("")
    setDifficulty("Easy")
    setTags("")
    setTimeLimit("2")
    setMemoryLimit("256")
    setBoilerplates({ ...DEFAULT_BOILERPLATES })
    setDriverCodes({ ...DEFAULT_DRIVERS })
    setTestCases([{ input: "", expected_output: "", is_sample: true }])
    setParsedProblems([])
    setImportedFileName("")
  }

  const handleSave = async () => {
    if (!title.trim()) { toast.error("Title is required."); return }
    if (!description.trim()) { toast.error("Description is required."); return }
    if (testCases.length === 0) { toast.error("Add at least one test case."); return }
    if (testCases.some((tc) => !tc.input.trim() || !tc.expected_output.trim())) {
      toast.error("All test cases must have input and expected output.")
      return
    }

    const parsedTimeLimit = parseFloat(timeLimit)
    const parsedMemoryLimit = parseInt(memoryLimit, 10)
    if (!Number.isFinite(parsedTimeLimit) || parsedTimeLimit <= 0) {
      toast.error("Time limit must be greater than 0.")
      return
    }
    if (!Number.isFinite(parsedMemoryLimit) || parsedMemoryLimit <= 0) {
      toast.error("Memory limit must be greater than 0.")
      return
    }

    setSaving(true)
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        difficulty,
        tags: tags.split(",").map((t: string) => t.trim()).filter(Boolean),
        time_limit: parsedTimeLimit,
        memory_limit: parsedMemoryLimit,
        boilerplates,
        driver_codes: driverCodes,
        test_cases: testCases,
      }

      if (isEdit) {
        const json = await updateProblemAction(initialProblem.id, payload)
        if (!json.data) throw new Error("Failed to update problem.")
        toast.success("Problem updated!")
        startNavigationProgress()
        router.push("/logiclab/admin")
      } else {
        const json = await seedProblemsAction([payload])
        if (!json.inserted) {
          toast.warning(json.message || "A problem with this title already exists.")
          return
        }
        toast.success("Problem created!")
        if (embedded && onSuccess) {
          resetForm()
          onSuccess()
        } else {
          startNavigationProgress()
          router.push("/logiclab/admin")
        }
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to save problem.")
    } finally {
      setSaving(false)
    }
  }

  const handleBulkImport = async () => {
    const validProblems = parsedProblems.filter((p) => p.isValid)
    if (validProblems.length === 0) {
      toast.error("No valid problems to import.")
      return
    }

    setSaving(true)
    try {
      const result = await seedProblemsAction(
        validProblems.map((p) => ({
          title: p.title,
          description: p.description,
          difficulty: p.difficulty,
          tags: p.tags,
          time_limit: p.time_limit,
          memory_limit: p.memory_limit,
          boilerplates: p.boilerplates,
          driver_codes: p.driver_codes,
          test_cases: p.test_cases,
        }))
      )

      toast.success(`Imported ${result.inserted} problems!`)
      if (embedded && onSuccess) {
        resetForm()
        onSuccess()
      } else {
        startNavigationProgress()
        router.push("/logiclab/admin")
      }
    } catch (err: any) {
      toast.error(err?.message || "Bulk import failed.")
    } finally {
      setSaving(false)
    }
  }

  const validBulkCount = parsedProblems.filter((p) => p.isValid).length
  const activeLangMeta = LANGUAGES.find((l) => String(l.id) === activeLang)

  return (
    <div className={cn("flex flex-col gap-6 w-full", !embedded && "p-4 md:p-8")}>
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {!embedded && (
            <Button variant="outline" size="icon" asChild className="h-9 w-9">
              <Link href="/logiclab/admin">
                <ArrowLeft className="size-4" />
              </Link>
            </Button>
          )}
          <div>
            {isEdit ? (
              <>
                <h1 className="text-xl font-semibold tracking-tight">Edit Problem</h1>
                <p className="text-xs text-muted-foreground">Update challenge details, test cases, and code templates.</p>
              </>
            ) : (
              <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "single" | "bulk")}>
                <TabsList className="h-9">
                  <TabsTrigger value="single" className="text-xs">Create Problem</TabsTrigger>
                  <TabsTrigger value="bulk" className="text-xs">Bulk Import (JSON / CSV)</TabsTrigger>
                </TabsList>
              </Tabs>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === "single" ? (
            <Button onClick={handleSave} disabled={saving} size="sm" className="gap-1.5">
              {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
              {isEdit ? "Update Problem" : "Save Problem"}
            </Button>
          ) : (
            <Button
              onClick={handleBulkImport}
              disabled={saving || validBulkCount === 0}
              size="sm"
              className="gap-1.5"
            >
              {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
              Import {validBulkCount > 0 ? `${validBulkCount} Problems` : ""}
            </Button>
          )}
        </div>
      </div>

      {/* Mode Content */}
      {activeTab === "single" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:items-stretch">
          {/* Left Column: Details & Test Cases */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <Card className="shadow-none">
              <CardHeader className="pb-4">
                <CardTitle className="text-sm font-semibold">Problem Details</CardTitle>
                <CardDescription className="text-xs">Basic metadata and problem statement.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="prob-title">Title</Label>
                  <Input
                    id="prob-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Two Sum"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Difficulty</Label>
                    <Select value={difficulty} onValueChange={(v) => setDifficulty(v as any)}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Easy">Easy</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="prob-tags">Topic Tags</Label>
                    <Input
                      id="prob-tags"
                      value={tags}
                      onChange={(e) => setTags(e.target.value)}
                      placeholder="Array, Hash Table"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="prob-desc">Description (Markdown)</Label>
                  <Textarea
                    id="prob-desc"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the problem statement, constraints, and examples..."
                    rows={7}
                    className="font-mono text-xs resize-y"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="time-limit">Time Limit (sec)</Label>
                    <Input
                      id="time-limit"
                      type="number"
                      step="0.5"
                      min="0.5"
                      max="10"
                      value={timeLimit}
                      onChange={(e) => setTimeLimit(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="mem-limit">Memory Limit (MB)</Label>
                    <Input
                      id="mem-limit"
                      type="number"
                      min="32"
                      max="1024"
                      value={memoryLimit}
                      onChange={(e) => setMemoryLimit(e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-none flex-1 flex flex-col">
              <CardHeader className="pb-4 flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle className="text-sm font-semibold">Test Cases ({testCases.length})</CardTitle>
                  <CardDescription className="text-xs">Sample cases are visible to students; hidden cases grade submissions.</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={addTestCase} className="h-8 text-xs gap-1">
                  <Plus className="size-3.5" /> Add Case
                </Button>
              </CardHeader>
              <CardContent className="space-y-3 flex-1 max-h-[460px] overflow-y-auto">
                {testCases.map((tc, idx) => (
                  <div key={idx} className="rounded-lg border p-3.5 space-y-3 bg-muted/20">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-foreground">Case #{idx + 1}</span>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <Switch
                            id={`sample-${idx}`}
                            checked={tc.is_sample}
                            onCheckedChange={(checked) => updateTestCase(idx, "is_sample", checked)}
                          />
                          <Label htmlFor={`sample-${idx}`} className="text-xs font-normal cursor-pointer">
                            {tc.is_sample ? "Sample" : "Hidden"}
                          </Label>
                        </div>
                        {testCases.length > 1 && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7 text-muted-foreground hover:text-destructive"
                            onClick={() => removeTestCase(idx)}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="space-y-1">
                        <Label className="text-[11px] text-muted-foreground">Input (stdin)</Label>
                        <Textarea
                          value={tc.input}
                          onChange={(e) => updateTestCase(idx, "input", e.target.value)}
                          rows={2}
                          placeholder="[2,7,11,15]&#10;9"
                          className="font-mono text-xs bg-background resize-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[11px] text-muted-foreground">Expected Output</Label>
                        <Textarea
                          value={tc.expected_output}
                          onChange={(e) => updateTestCase(idx, "expected_output", e.target.value)}
                          rows={2}
                          placeholder="[0,1]"
                          className="font-mono text-xs bg-background resize-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Starter & Driver Code */}
          <div className="lg:col-span-6 flex flex-col">
            <Card className="shadow-none flex-1 flex flex-col">
              <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                    <Code2 className="size-4" />
                    Code Templates
                  </CardTitle>
                  <CardDescription className="text-xs">Starter boilerplate and hidden judge driver per language.</CardDescription>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 flex-1 flex flex-col">
                {/* Language & Editor Mode Tabs */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Tabs value={activeLang} onValueChange={setActiveLang}>
                    <TabsList className="h-8">
                      {LANGUAGES.map((lang) => (
                        <TabsTrigger key={lang.id} value={String(lang.id)} className="text-xs px-3">
                          {lang.name}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                  </Tabs>

                  <Tabs value={editorMode} onValueChange={(v) => setEditorMode(v as any)}>
                    <TabsList className="h-8">
                      <TabsTrigger value="boilerplate" className="text-xs px-3">Boilerplate</TabsTrigger>
                      <TabsTrigger value="driver" className="text-xs px-3">Driver Code</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>

                {/* Single clean Monaco Editor */}
                <div className="relative flex-1 min-h-[360px] rounded-lg border overflow-hidden bg-background">
                  <div className="absolute inset-0">
                    <Editor
                      height="100%"
                      language={activeLangMeta?.value || "python"}
                      value={editorMode === "boilerplate" ? (boilerplates[activeLang] || "") : (driverCodes[activeLang] || "")}
                      onChange={(v) => {
                        if (editorMode === "boilerplate") {
                          setBoilerplates({ ...boilerplates, [activeLang]: v || "" })
                        } else {
                          setDriverCodes({ ...driverCodes, [activeLang]: v || "" })
                        }
                      }}
                      theme={monacoTheme}
                      options={{
                        fontSize: 12,
                        minimap: { enabled: false },
                        scrollBeyondLastLine: false,
                        wordWrap: "on",
                        automaticLayout: true,
                        padding: { top: 10, bottom: 10 },
                        lineNumbersMinChars: 3,
                      }}
                    />
                  </div>
                </div>

                {/* Optional Collapsible Signature Generator */}
                <Collapsible open={sigOpen} onOpenChange={setSigOpen} className="rounded-lg border bg-muted/20">
                  <CollapsibleTrigger asChild>
                    <button
                      type="button"
                      className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-medium text-foreground hover:bg-muted/40 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Wand2 className="size-3.5 text-muted-foreground" />
                        Auto-generate boilerplate &amp; driver from signature
                      </span>
                      <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", sigOpen && "rotate-180")} />
                    </button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="px-3.5 pb-3.5 pt-2 border-t space-y-3">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="space-y-1">
                        <Label className="text-xs">Function Name</Label>
                        <Input
                          value={sigName}
                          onChange={(e) => setSigName(e.target.value)}
                          placeholder="twoSum"
                          className="h-8 text-xs font-mono bg-background"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Return Type</Label>
                        <Select value={sigReturnType} onValueChange={setSigReturnType}>
                          <SelectTrigger className="h-8 text-xs font-mono bg-background w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {RETURN_SIGNATURE_TYPES.map((t) => (
                              <SelectItem key={t} value={t} className="text-xs font-mono">{t}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs">Parameters</Label>
                        <Button variant="ghost" size="sm" onClick={addArg} className="h-6 text-xs px-2">
                          + Add Param
                        </Button>
                      </div>
                      {sigArgs.map((arg, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <Input
                            value={arg.name}
                            onChange={(e) => updateArg(idx, "name", e.target.value)}
                            placeholder="nums"
                            className="h-8 text-xs font-mono bg-background flex-1"
                          />
                          <Select value={arg.type} onValueChange={(v) => updateArg(idx, "type", v)}>
                            <SelectTrigger className="h-8 text-xs font-mono bg-background flex-1">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {SIGNATURE_TYPES.map((t) => (
                                <SelectItem key={t} value={t} className="text-xs font-mono">{t}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Button variant="ghost" size="icon" className="size-7 text-muted-foreground hover:text-destructive" onClick={() => removeArg(idx)}>
                            <X className="size-3.5" />
                          </Button>
                        </div>
                      ))}
                    </div>

                    <Button size="sm" variant="secondary" onClick={handleGenerateTemplates} className="w-full h-8 text-xs">
                      Generate Templates for All Languages
                    </Button>
                  </CollapsibleContent>
                </Collapsible>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        /* BULK IMPORT */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:items-stretch">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <Card className={cn("shadow-none flex flex-col", parsedProblems.length === 0 && "flex-1")}>
              <CardContent className="p-6 flex-1 flex flex-col">
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "border-2 border-dashed rounded-xl p-10 flex-1 min-h-[240px] flex flex-col items-center justify-center gap-3 transition-colors cursor-pointer text-center",
                    dragActive ? "border-primary bg-primary/5" : "border-border hover:bg-muted/30"
                  )}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.json"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div className="size-11 rounded-lg bg-muted flex items-center justify-center">
                    <Upload className="size-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {importedFileName ? `Selected: ${importedFileName}` : "Drop a JSON or CSV file here, or click to browse"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Validate rows before importing into LogicLab.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {parsedProblems.length > 0 && (
              <Card className="py-0 shadow-none overflow-hidden flex-1 flex flex-col">
                <CardHeader className="p-4 border-b flex flex-row items-center justify-between space-y-0">
                  <div className="flex items-center gap-2">
                    <FileText className="size-4 text-muted-foreground" />
                    <CardTitle className="text-sm font-semibold">
                      Preview ({parsedProblems.length})
                    </CardTitle>
                  </div>
                  <Badge variant={validBulkCount === parsedProblems.length ? "secondary" : "destructive"} className="text-xs">
                    {validBulkCount} / {parsedProblems.length} valid
                  </Badge>
                </CardHeader>
                <CardContent className="p-0 max-h-96 overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/40 hover:bg-muted/40">
                        <TableHead className="pl-4">Title</TableHead>
                        <TableHead className="w-24">Difficulty</TableHead>
                        <TableHead className="w-20 text-center">Cases</TableHead>
                        <TableHead className="w-24 pr-4 text-right">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {parsedProblems.map((prob, idx) => (
                        <TableRow key={idx}>
                          <TableCell className="pl-4">
                            <p className="font-medium text-sm">{prob.title || "Untitled"}</p>
                            {!prob.isValid && (
                              <p className="text-xs text-destructive flex items-center gap-1 mt-0.5">
                                <AlertCircle className="size-3 shrink-0" />
                                {prob.errors[0]}
                              </p>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-[11px]">{prob.difficulty}</Badge>
                          </TableCell>
                          <TableCell className="text-center font-mono text-xs">{prob.test_cases.length}</TableCell>
                          <TableCell className="pr-4 text-right">
                            {prob.isValid ? (
                              <Badge variant="secondary" className="text-[11px] text-emerald-600 dark:text-emerald-400">
                                <Check className="size-3 mr-1" /> Valid
                              </Badge>
                            ) : (
                              <Badge variant="destructive" className="text-[11px]">
                                <X className="size-3 mr-1" /> Invalid
                              </Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right: Format Guide */}
          <div className="lg:col-span-5 flex flex-col">
            <Card className="shadow-none flex-1 flex flex-col">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Format Reference</CardTitle>
                <CardDescription className="text-xs">Copy a starter template to structure your import file.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Tabs value={activeTemplateTab} onValueChange={(v) => setActiveTemplateTab(v as any)}>
                  <TabsList className="grid grid-cols-3 w-full h-8">
                    <TabsTrigger value="json" className="text-xs">JSON</TabsTrigger>
                    <TabsTrigger value="csv_robust" className="text-xs">CSV (Full)</TabsTrigger>
                    <TabsTrigger value="csv_simple" className="text-xs">CSV (Simple)</TabsTrigger>
                  </TabsList>

                  {[
                    { key: "json", content: JSON_TEMPLATE },
                    { key: "csv_robust", content: CSV_ROBUST_TEMPLATE },
                    { key: "csv_simple", content: CSV_SIMPLE_TEMPLATE },
                  ].map(({ key, content }) => (
                    <TabsContent key={key} value={key} className="mt-3">
                      <div className="relative rounded-lg border bg-muted/30 p-3 font-mono text-[11px] overflow-x-auto text-muted-foreground max-h-64 whitespace-pre">
                        <Button
                          variant="secondary"
                          size="icon"
                          className="absolute right-2 top-2 size-7"
                          onClick={() => handleCopyTemplate(content)}
                          title="Copy template"
                        >
                          <Copy className="size-3.5" />
                        </Button>
                        {content}
                      </div>
                    </TabsContent>
                  ))}
                </Tabs>

                <ul className="text-xs text-muted-foreground space-y-1.5 list-disc pl-4">
                  <li><code>title</code> and <code>description</code> are required.</li>
                  <li><code>difficulty</code> defaults to Easy (Easy, Medium, Hard).</li>
                  <li><code>tags</code> may be an array (JSON) or comma/semicolon-separated (CSV).</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
