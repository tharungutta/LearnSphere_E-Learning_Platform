import { useState } from 'react';
import Editor from '@monaco-editor/react';
import { motion } from 'motion/react';
import { Coffee, Play, RotateCcw, ChevronDown, ChevronRight, Sparkles, Code2 } from 'lucide-react';
import Layout from '../../components/Layout';
import { GlassPanel } from '../../components/GlassSystem';
import { post } from '../../api/client';

const JAVA_MODULES = [
  {
    id: 'm1', title: '1. Variables & Primitives (Java 21)',
    subtopics: [
      { id: 'vars', label: 'Primitive Types & var Inference', theory: 'Primitives live on the stack; Java 21 supports local `var` type inference.', syntax: 'var xp = 120;\nfinal double gpa = 9.6;', code: 'public class Main {\n  public static void main(String[] args) {\n    var xp = 120;\n    System.out.println("Java 21 XP: " + xp);\n  }\n}', practice: 'Declare price=499 and tax=18 using var, then print total.' },
    ],
  },
  {
    id: 'm2', title: '2. Operators & Expressions',
    subtopics: [
      { id: 'ops', label: 'Arithmetic, Ternary & Bitwise', theory: 'Ternary expressions and bitwise masks power compact conditional logic.', syntax: 'String tier = xp >= 100 ? "Pro" : "Starter";', code: 'public class Main {\n  public static void main(String[] args) {\n    int n = 15;\n    System.out.println((n & 1) == 0 ? "Even" : "Odd");\n  }\n}', practice: 'Check whether 42 is divisible by both 2 and 3.' },
    ],
  },
  {
    id: 'm3', title: '3. Control Flow & Switch Expressions',
    subtopics: [
      { id: 'switch21', label: 'Java 21 Arrow Switch', theory: 'Arrow switch expressions return values directly without fall-through bugs.', syntax: 'String msg = switch (day) { case 1 -> "Mon"; default -> "Other"; };', code: 'public class Main {\n  public static void main(String[] args) {\n    int level = 2;\n    String badge = switch (level) { case 1 -> "Bronze"; case 2 -> "Silver"; default -> "Gold"; };\n    System.out.println("Badge: " + badge);\n  }\n}', practice: 'Map grades A/B/C to GPA points using switch expressions.' },
    ],
  },
  {
    id: 'm4', title: '4. Loops & Iteration',
    subtopics: [
      { id: 'loops', label: 'for, while & Enhanced for-each', theory: 'Use enhanced for-each when iterating collections cleanly.', syntax: 'for (int x : arr) sum += x;', code: 'public class Main {\n  public static void main(String[] args) {\n    int sum = 0;\n    for (int i = 1; i <= 5; i++) sum += i;\n    System.out.println("Sum = " + sum);\n  }\n}', practice: 'Print the first 8 Fibonacci numbers.' },
    ],
  },
  {
    id: 'm5', title: '5. Arrays & Matrices',
    subtopics: [
      { id: 'arrays', label: '1D & 2D Arrays + Arrays.sort', theory: 'Fixed-size contiguous memory structures with O(1) index lookup.', syntax: 'int[] nums = {5, 2, 9};\nArrays.sort(nums);', code: 'import java.util.Arrays;\npublic class Main {\n  public static void main(String[] args) {\n    int[] nums = {5, 2, 9, 1};\n    Arrays.sort(nums);\n    System.out.println(Arrays.toString(nums));\n  }\n}', practice: 'Find the second largest element in {10, 4, 22, 18}.' },
    ],
  },
  {
    id: 'm6', title: '6. Strings & StringBuilder',
    subtopics: [
      { id: 'str', label: 'Immutable String & Text Blocks', theory: 'Java 21 text blocks (""") simplify multi-line strings; StringBuilder avoids O(n^2) concatenation.', syntax: 'String json = """\n  {"lang": "Java 21"}\n""";', code: 'public class Main {\n  public static void main(String[] args) {\n    var sb = new StringBuilder("LearnSphere");\n    System.out.println(sb.reverse());\n  }\n}', practice: 'Check if "racecar" is a palindrome.' },
    ],
  },
  {
    id: 'm7', title: '7. Methods & Recursion',
    subtopics: [
      { id: 'rec', label: 'Overloading & Recursive Calls', theory: 'Base case + recursive step solve tree and divide-and-conquer problems cleanly.', syntax: 'static int fact(int n) { return n <= 1 ? 1 : n * fact(n - 1); }', code: 'public class Main {\n  static int fact(int n) { return n <= 1 ? 1 : n * fact(n - 1); }\n  public static void main(String[] args) {\n    System.out.println("5! = " + fact(5));\n  }\n}', practice: 'Write recursive power(base, exp).' },
    ],
  },
  {
    id: 'm8', title: '8. Classes, Objects & Constructors',
    subtopics: [
      { id: 'classes', label: 'Encapsulation & this', theory: 'Private fields + constructors protect object invariants.', syntax: 'class Course { private String title; }', code: 'class Course {\n  String title;\n  Course(String t) { this.title = t; }\n  void show() { System.out.println("Course: " + title); }\n}\npublic class Main {\n  public static void main(String[] args) { new Course("Java 21").show(); }\n}', practice: 'Create a BankAccount class with deposit() and getBalance().' },
    ],
  },
  {
    id: 'm9', title: '9. Java 21 Records & Sealed Classes',
    subtopics: [
      { id: 'records', label: 'Immutable Data Records', theory: 'Records auto-generate constructors, getters, equals, hashCode, and toString.', syntax: 'record Learner(String name, int xp) {}', code: 'public class Main {\n  record Learner(String name, int xp) {}\n  public static void main(String[] args) {\n    var l = new Learner("Tharun", 450);\n    System.out.println(l);\n  }\n}', practice: 'Define a Product record(String name, double price) and print it.' },
    ],
  },
  {
    id: 'm10', title: '10. Inheritance & Polymorphism',
    subtopics: [
      { id: 'poly', label: 'extends & @Override', theory: 'Dynamic method dispatch resolves overridden methods at runtime.', syntax: '@Override void speak() { ... }', code: 'class Animal { void speak() { System.out.println("Sound"); } }\nclass Dog extends Animal { @Override void speak() { System.out.println("Bark"); } }\npublic class Main {\n  public static void main(String[] args) { Animal a = new Dog(); a.speak(); }\n}', practice: 'Override area() in Circle and Square subclasses.' },
    ],
  },
  {
    id: 'm11', title: '11. Interfaces & Abstract Classes',
    subtopics: [
      { id: 'iface', label: 'Functional Interfaces', theory: 'Single-abstract-method interfaces power Java lambdas cleanly.', syntax: '@FunctionalInterface interface Greet { String say(String n); }', code: 'interface Greet { String say(String n); }\npublic class Main {\n  public static void main(String[] args) {\n    Greet g = name -> "Hello, " + name;\n    System.out.println(g.say("LearnSphere"));\n  }\n}', practice: 'Implement a Payable interface for Invoice and Salary.' },
    ],
  },
  {
    id: 'm12', title: '12. Pattern Matching (Java 21)',
    subtopics: [
      { id: 'pm21', label: 'instanceof & Switch Pattern Matching', theory: 'Java 21 binds typed variables directly inside instanceof and switch cases.', syntax: 'if (obj instanceof String s) System.out.println(s.length());', code: 'public class Main {\n  static String describe(Object o) {\n    return switch (o) {\n      case Integer i -> "Int: " + i;\n      case String s -> "Str(" + s.length() + ")";\n      default -> "Other";\n    };\n  }\n  public static void main(String[] args) { System.out.println(describe("Java21")); }\n}', practice: 'Match Double, String, and null in a Java 21 switch.' },
    ],
  },
  {
    id: 'm13', title: '13. Exception Handling',
    subtopics: [
      { id: 'exc', label: 'try-catch-finally & Custom Exceptions', theory: 'Handle recoverable errors gracefully and always release resources.', syntax: 'try { ... } catch (IllegalArgumentException e) { ... }', code: 'public class Main {\n  public static void main(String[] args) {\n    try { int x = 10 / 0; }\n    catch (ArithmeticException e) { System.out.println("Caught: " + e.getMessage()); }\n  }\n}', practice: 'Throw a custom InvalidAgeException if age < 18.' },
    ],
  },
  {
    id: 'm14', title: '14. Generics & Bounded Types',
    subtopics: [
      { id: 'gen', label: 'Generic Classes <T>', theory: 'Compile-time type safety without casting.', syntax: 'class Box<T> { T val; }', code: 'class Box<T> { T v; Box(T v) { this.v = v; } }\npublic class Main {\n  public static void main(String[] args) { System.out.println(new Box<>("Java 21").v); }\n}', practice: 'Write a generic swap method for arrays.' },
    ],
  },
  {
    id: 'm15', title: '15. List, Set & Sequenced Collections (Java 21)',
    subtopics: [
      { id: 'seq', label: 'getFirst() / getLast() & HashSet', theory: 'Java 21 SequencedCollection adds getFirst(), getLast(), and reversed().', syntax: 'list.getFirst(); list.reversed();', code: 'import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    var list = new ArrayList<>(List.of("Java", "SQL", "React"));\n    System.out.println(list.getFirst() + " -> " + list.getLast());\n  }\n}', practice: 'Deduplicate a List using LinkedHashSet and print reversed().' },
    ],
  },
  {
    id: 'm16', title: '16. Map, HashMap & TreeMap',
    subtopics: [
      { id: 'map', label: 'Frequency Maps & computeIfAbsent', theory: 'HashMap offers O(1) lookup; TreeMap keeps keys sorted.', syntax: 'map.merge(word, 1, Integer::sum);', code: 'import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Map<String, Integer> freq = new HashMap<>();\n    for (var w : List.of("java", "sql", "java")) freq.merge(w, 1, Integer::sum);\n    System.out.println(freq);\n  }\n}', practice: 'Group student names by first character using computeIfAbsent.' },
    ],
  },
  {
    id: 'm17', title: '17. Streams API & Collectors',
    subtopics: [
      { id: 'streams', label: 'filter, map, reduce & groupingBy', theory: 'Declaratively process collections without mutating source lists.', syntax: 'nums.stream().filter(n -> n % 2 == 0).toList();', code: 'import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    int sum = List.of(1,2,3,4,5,6).stream().filter(n -> n % 2 == 0).mapToInt(n -> n).sum();\n    System.out.println("Even sum = " + sum);\n  }\n}', practice: 'Filter names starting with "A" and uppercase them.' },
    ],
  },
  {
    id: 'm18', title: '18. Optional & Null Safety',
    subtopics: [
      { id: 'opt', label: 'Optional.ofNullable & orElseGet', theory: 'Avoid NullPointerException by modeling absence explicitly.', syntax: 'Optional.ofNullable(name).orElse("Guest");', code: 'import java.util.Optional;\npublic class Main {\n  public static void main(String[] args) {\n    String res = Optional.<String>ofNullable(null).orElse("LearnSphere");\n    System.out.println(res);\n  }\n}', practice: 'Chain Optional.map() to safely uppercase a nullable username.' },
    ],
  },
  {
    id: 'm19', title: '19. Virtual Threads & Concurrency (Java 21)',
    subtopics: [
      { id: 'vthreads', label: 'Thread.ofVirtual() & CompletableFuture', theory: 'Java 21 Virtual Threads scale to thousands of lightweight concurrent tasks.', syntax: 'Thread.startVirtualThread(() -> ...);', code: 'public class Main {\n  public static void main(String[] args) throws Exception {\n    var t = Thread.ofVirtual().start(() -> System.out.println("Running on Java 21 Virtual Thread!"));\n    t.join();\n  }\n}', practice: 'Launch 3 virtual threads and join all of them.' },
    ],
  },
  {
    id: 'm20', title: '20. Date/Time API & File I/O',
    subtopics: [
      { id: 'time', label: 'LocalDate, Duration & ZonedDateTime', theory: 'java.time provides immutable, thread-safe date and duration math.', syntax: 'LocalDate.now().plusDays(30);', code: 'import java.time.*;\npublic class Main {\n  public static void main(String[] args) {\n    System.out.println("30 days later: " + LocalDate.now().plusDays(30));\n  }\n}', practice: 'Calculate days between two LocalDate values using ChronoUnit.DAYS.' },
    ],
  },
];

export default function JavaLabPage() {
  const [openMod, setOpenMod] = useState('m1');
  const [sub, setSub] = useState(JAVA_MODULES[0].subtopics[0]);
  const [code, setCode] = useState(JAVA_MODULES[0].subtopics[0].code);
  const [output, setOutput] = useState(null);
  const [running, setRunning] = useState(false);

  function selectSub(s) {
    setSub(s);
    setCode(s.code);
    setOutput(null);
  }

  async function runJava() {
    setRunning(true);
    try {
      const res = await post('/api/playground/execute', { language: 'java', sourceCode: code, stdin: '' });
      setOutput(res.execution);
    } catch (err) {
      setOutput({ status: 'Error', stderr: err.message });
    } finally {
      setRunning(false);
    }
  }

  return (
    <Layout hideFooter fullWidth workspace="student">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-4 grid lg:grid-cols-12 gap-4 h-[calc(100vh-80px)]">
        {/* Left Sidebar: Main Topics + Subtopics */}
        <aside className="lg:col-span-3 overflow-y-auto pr-1">
          <GlassPanel variant="opal" className="p-4 space-y-2">
            <h2 className="font-display font-bold text-base flex items-center gap-2 text-accent">
              <Coffee className="w-4 h-4" /> Java 21 Curriculum (20 Topics)
            </h2>
            {JAVA_MODULES.map((m) => (
              <div key={m.id} className="space-y-1">
                <button
                  onClick={() => setOpenMod(openMod === m.id ? '' : m.id)}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-bold hover:bg-sunken/60"
                >
                  <span>{m.title}</span>
                  {openMod === m.id ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                </button>
                {openMod === m.id && (
                  <div className="pl-2 space-y-1">
                    {m.subtopics.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => selectSub(s)}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition ${
                          sub.id === s.id ? 'bg-accent text-white font-semibold' : 'text-muted hover:text-ink hover:bg-sunken/50'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </GlassPanel>
        </aside>

        {/* Center: 3D-Interactive Explanation & Syntax Cards */}
        <section className="lg:col-span-4 space-y-4 overflow-y-auto pr-1" style={{ perspective: 1000 }}>
          <motion.div
            key={sub.id}
            initial={{ opacity: 0, rotateX: 8, y: 12 }}
            animate={{ opacity: 1, rotateX: 0, y: 0 }}
            whileHover={{ rotateY: -2, rotateX: 2 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="rounded-[20px] glass-prism p-5 space-y-4 shadow-lift"
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-teal">3D Concept Card</span>
            <h1 className="font-display font-bold text-xl">{sub.label}</h1>
            <p className="text-xs text-muted leading-relaxed">{sub.theory}</p>
            <div>
              <p className="text-[11px] font-bold uppercase text-muted mb-1">Syntax Blueprint</p>
              <pre className="p-3 rounded-xl bg-slate-950 text-sky-300 font-mono text-xs overflow-x-auto">{sub.syntax}</pre>
            </div>
            <div className="p-4 rounded-xl glass-peach space-y-1">
              <p className="text-xs font-bold flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5 text-signal" /> Practice Task</p>
              <p className="text-xs leading-relaxed">{sub.practice}</p>
            </div>
          </motion.div>
        </section>

        {/* Right: Monaco Java Editor + Console */}
        <section className="lg:col-span-5 flex flex-col gap-3 overflow-hidden">
          <GlassPanel variant="opal" className="p-3 flex items-center justify-between">
            <span className="text-xs font-bold flex items-center gap-1.5"><Code2 className="w-4 h-4 text-teal" /> Java 22 Sandbox</span>
            <div className="flex gap-2">
              <button onClick={() => setCode(sub.code)} className="px-3 py-1.5 rounded-xl glass-crystal text-xs font-semibold inline-flex items-center gap-1"><RotateCcw className="w-3.5 h-3.5" /> Reset</button>
              <button onClick={runJava} disabled={running} className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#075985] to-[#0F766E] text-white text-xs font-semibold inline-flex items-center gap-1">
                <Play className="w-3.5 h-3.5" /> {running ? 'Running...' : 'Run Java'}
              </button>
            </div>
          </GlassPanel>

          <GlassPanel variant="opal" className="flex-1 overflow-hidden min-h-[260px]">
            <Editor height="100%" language="java" value={code} onChange={(v) => setCode(v || '')} theme="vs-dark" options={{ fontSize: 13, minimap: { enabled: false } }} />
          </GlassPanel>

          <GlassPanel variant="opal" className="h-40 p-4 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-bold uppercase text-muted">Console Output</span>
              {output && <span className={`text-[11px] font-bold ${output.status === 'Accepted' ? 'text-emerald' : 'text-signal'}`}>{output.status}</span>}
            </div>
            <pre className="flex-1 p-3 rounded-xl bg-slate-950 text-sky-200 text-xs font-mono overflow-auto whitespace-pre-wrap">
              {output ? (output.stdout || output.stderr || '(no output)') : 'Click Run Java to compile & execute...'}
            </pre>
          </GlassPanel>
        </section>
      </div>
    </Layout>
  );
}
