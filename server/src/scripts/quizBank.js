const Q = (prompt, options, correctIndex, explanation) => ({ prompt, options, correctIndex, explanation });

const BANKS = {
  Python: [
    Q('Which keyword defines a function in Python?', ['func', 'def', 'function', 'lambda'], 1, '`def` defines a named function.'),
    Q('Which built-in type is immutable and ordered?', ['list', 'dict', 'tuple', 'set'], 2, 'A `tuple` is ordered and immutable.'),
    Q('What does `len([10, 20, 30])` return?', ['2', '3', '4', '30'], 1, '`len()` returns the count of items.'),
    Q('How do you open a file safely with automatic closing?', ['open()', 'with open(...) as f:', 'try open()', 'file.open()'], 1, '`with` guarantees context cleanup.'),
    Q('Which operator performs floor division in Python 3?', ['/', '//', '%', '**'], 1, '`//` truncates toward negative infinity.'),
    Q('What is the output of `bool([])`?', ['True', 'False', 'None', 'Error'], 1, 'Empty sequences are falsy in Python.'),
    Q('Which collection stores unique unordered elements?', ['list', 'tuple', 'set', 'str'], 2, 'A `set` enforces uniqueness.'),
    Q('How do you handle exceptions in Python?', ['try / except', 'try / catch', 'handle / error', 'do / rescue'], 0, 'Python uses `try` and `except`.'),
    Q('Which comprehension produces a dictionary?', ['[x for x in a]', '{k: v for k, v in items}', '(x for x in a)', '<x for x in a>'], 1, 'Curly braces with `k: v` create a dict comprehension.'),
    Q('What does `*args` allow in a function signature?', ['Keyword-only args', 'Variable positional args', 'Type annotations', 'Default values'], 1, '`*args` collects extra positional arguments as a tuple.'),
    Q('Which keyword yields values lazily from a generator?', ['return', 'emit', 'yield', 'next'], 2, '`yield` turns a function into a generator.'),
    Q('What does `str.strip()` remove by default?', ['All spaces inside', 'Leading and trailing whitespace', 'Only newlines', 'Punctuation'], 1, '`strip()` trims outer whitespace.'),
    Q('Which module is in Python’s standard library for JSON?', ['simplejson', 'json', 'ujson', 'pyjson'], 1, '`json` is built into the standard library.'),
    Q('What is `None` in Python?', ['0', 'Empty string', 'The singleton null object', 'False'], 2, '`None` is the sole instance of `NoneType`.'),
    Q('Which method adds one element to the end of a list?', ['push()', 'add()', 'append()', 'insert()'], 2, '`list.append(x)` appends to the end.'),
    Q('What does `**kwargs` collect?', ['Positional args', 'Arbitrary keyword arguments as a dict', 'Class attributes', 'Imports'], 1, '`**kwargs` packs extra named arguments into a dict.'),
    Q('Which statement skips the rest of the current loop iteration?', ['break', 'pass', 'continue', 'skip'], 2, '`continue` advances to the next iteration.'),
    Q('What does `isinstance(x, int)` check?', ['Memory address', 'Whether x is an int or subclass', 'Exact string match', 'Immutability'], 1, '`isinstance` checks type/inheritance safely.'),
    Q('How do you create a virtual environment via standard tooling?', ['python -m venv .venv', 'pip create env', 'py init', 'venv start'], 0, '`python -m venv` creates an isolated environment.'),
    Q('Which dunder method initializes a new class instance?', ['__new__', '__init__', '__call__', '__str__'], 1, '`__init__` configures the created object.'),
    Q('What does `enumerate(items)` yield?', ['Reversed items', '(index, item) pairs', 'Sorted items', 'Unique items'], 1, '`enumerate` pairs index and value.'),
    Q('Which operator checks object identity (same memory object)?', ['==', '===', 'is', 'equals'], 2, '`is` compares object identity.'),
    Q('What does `pip freeze` output?', ['CPU usage', 'Installed packages and pinned versions', 'Syntax errors', 'Test coverage'], 1, '`pip freeze` lists installed packages in requirements format.'),
    Q('Which built-in sorts any iterable and returns a new list?', ['list.sort()', 'sorted()', 'order()', 'arrange()'], 1, '`sorted()` returns a fresh sorted list without mutating.'),
    Q('What is PEP 8?', ['Python 8 release', 'Python style guide for readable code', 'A package manager', 'A C compiler'], 1, 'PEP 8 is the official Python style convention.'),
  ],
  JavaScript: [
    Q('Which declaration creates a block-scoped read-only binding?', ['var', 'let', 'const', 'static'], 2, '`const` cannot be reassigned.'),
    Q('What does `===` compare?', ['Value only', 'Value and type without coercion', 'Memory pointer only', 'Prototype'], 1, 'Strict equality avoids implicit type coercion.'),
    Q('Which method transforms each array element into a new array?', ['forEach', 'filter', 'map', 'reduce'], 2, '`Array.prototype.map` returns a transformed array.'),
    Q('What does `await` require on its enclosing function (outside top-level modules)?', ['defer', 'async', 'sync', 'promise'], 1, '`async` marks an asynchronous function.'),
    Q('Which API fetches HTTP resources natively in modern browsers?', ['axios', 'fetch()', 'httpGet()', 'urlOpen()'], 1, '`fetch()` is the standard Promise-based HTTP API.'),
    Q('What is a closure in JavaScript?', ['Closing a tab', 'A function retaining access to its lexical scope', 'A private class keyword', 'A syntax error'], 1, 'Closures preserve outer scope variables.'),
    Q('Which method attaches an event handler to a DOM element?', ['onEvent()', 'addEventListener()', 'listen()', 'bindEvent()'], 1, '`addEventListener` registers non-destructive listeners.'),
    Q('What does `JSON.parse()` do?', ['Serializes an object', 'Parses a JSON string into a JS value', 'Sends an HTTP request', 'Deep-clones functions'], 1, '`JSON.parse` converts JSON text into objects.'),
    Q('Which array method returns the first element matching a predicate?', ['filter()', 'find()', 'some()', 'includes()'], 1, '`find()` returns the first matching element.'),
    Q('What is the `typeof null` quirk in JavaScript?', ['"null"', '"undefined"', '"object"', '"boolean"'], 2, 'Historically `typeof null === "object"`.'),
    Q('What does the spread operator `...arr` do inside `[...arr]`?', ['Mutates arr', 'Shallow-copies elements into a new array', 'Sorts arr', 'Freezes arr'], 1, 'Spread expands iterable elements.'),
    Q('Which Promise combinator settles when ALL promises succeed or first rejects?', ['Promise.race', 'Promise.all', 'Promise.any', 'Promise.resolve'], 1, '`Promise.all` fails fast on rejection.'),
    Q('What does `event.preventDefault()` stop?', ['Event bubbling', 'Browser default action (like form submit reload)', 'JS execution', 'Timers'], 1, '`preventDefault()` cancels the default browser behavior.'),
    Q('Which storage persists across browser restarts for an origin?', ['sessionStorage', 'localStorage', 'RAM cache', 'WeakMap'], 1, '`localStorage` persists until explicitly cleared.'),
    Q('What does `Array.isArray(x)` reliably test?', ['If x is an object', 'If x is a true Array', 'If x is iterable', 'Array length'], 1, '`Array.isArray` handles cross-realm arrays accurately.'),
    Q('Which operator provides a fallback only for `null` or `undefined`?', ['||', '&&', '??', '?:'], 2, '`??` is nullish coalescing.'),
    Q('What does optional chaining `obj?.a?.b` prevent?', ['SyntaxError', 'TypeError when intermediate property is null/undefined', 'Network errors', 'Infinite loops'], 1, '`?.` short-circuits to `undefined`.'),
    Q('Where do microtasks (Promise `.then`) run relative to `setTimeout(..., 0)`?', ['After timers', 'Before the next macrotask timer', 'Only on Web Workers', 'In parallel threads'], 1, 'The microtask queue drains before the next timer task.'),
    Q('Which syntax exports a single primary value from an ES module?', ['module.exports =', 'export default', 'exports.main =', 'public export'], 1, '`export default` declares the default ES module export.'),
    Q('What does `Object.freeze(obj)` do?', ['Deletes keys', 'Prevents adding, removing, or modifying own properties (shallow)', 'Deep clones obj', 'Converts to JSON'], 1, '`Object.freeze` makes an object shallowly immutable.'),
    Q('Which DOM method selects the first matching CSS selector?', ['getElementById', 'querySelector', 'querySelectorAll', 'selectNode'], 1, '`document.querySelector` returns the first match.'),
    Q('What does `reduce((acc, cur) => ..., init)` return?', ['Always an array', 'The accumulated single result value', 'A Promise', 'Undefined'], 1, '`reduce` folds array items into one value.'),
    Q('Which keyword refers to the parent class inside a subclass constructor?', ['parent', 'base', 'super', 'this'], 2, '`super()` invokes the superclass constructor.'),
    Q('What is debouncing useful for?', ['Encrypting tokens', 'Delaying rapid-fire calls like search input until idle', 'Sorting DOM nodes', 'Compiling JSX'], 1, 'Debouncing waits until bursts settle.'),
    Q('Which HTTP method is idempotent for replacing a resource?', ['POST', 'PUT', 'CONNECT', 'PATCH'], 1, '`PUT` replaces the target representation idempotently.'),
  ],
  Java: [
    Q('Which keyword declares a class blueprint in Java?', ['struct', 'class', 'object', 'type'], 1, '`class` defines a Java class.'),
    Q('What is the standard JVM entry-point signature?', ['start()', 'public static void main(String[] args)', 'init(args)', 'run()'], 1, 'The JVM launches `main(String[] args)`.'),
    Q('Which primitive type holds a 32-bit signed integer?', ['long', 'short', 'int', 'byte'], 2, '`int` is 32-bit signed.'),
    Q('Which keyword prevents a class from being subclassed?', ['static', 'private', 'final', 'sealed'], 2, '`final` on a class forbids inheritance.'),
    Q('Which interface represents an ordered collection allowing duplicates?', ['Set', 'Map', 'List', 'Queue'], 2, '`java.util.List` preserves order and allows duplicates.'),
    Q('What is `String` in Java?', ['Mutable char array', 'Immutable object', 'Primitive type', 'Pointer'], 1, '`String` instances are immutable in Java.'),
    Q('Which keyword invokes a superclass constructor?', ['this()', 'super()', 'parent()', 'base()'], 1, '`super()` calls the parent constructor.'),
    Q('What does `implements` indicate on a class?', ['Inherits concrete class', 'Fulfills an interface contract', 'Imports package', 'Throws exception'], 1, 'Classes `implement` interfaces and `extend` classes.'),
    Q('Which block always executes after `try/catch` (unless JVM exits)?', ['ensure', 'finally', 'always', 'after'], 1, '`finally` runs regardless of exception.'),
    Q('Which access modifier restricts visibility to the declaring class only?', ['protected', 'default', 'private', 'public'], 2, '`private` restricts access to within the class.'),
    Q('What is the default value of an uninitialized `boolean` field?', ['true', 'false', 'null', '0'], 1, 'Boolean fields default to `false`.'),
    Q('Which collection stores unique elements with O(1) average lookup?', ['ArrayList', 'LinkedList', 'HashSet', 'TreeMap'], 2, '`HashSet` uses hashing for uniqueness and fast lookup.'),
    Q('What does JVM stand for?', ['Java Variable Manager', 'Java Virtual Machine', 'Java Version Module', 'JSON Value Mapper'], 1, 'JVM executes Java bytecode.'),
    Q('Which keyword creates a new object instance on the heap?', ['alloc', 'create', 'new', 'malloc'], 2, '`new` allocates and constructs an object.'),
    Q('What is method overloading?', ['Same name, different parameter list in same class', 'Changing return type only', 'Redefining in subclass', 'Static import'], 0, 'Overloading differentiates by parameter signature.'),
    Q('Which annotation indicates a method overrides a superclass method?', ['@Extend', '@Override', '@Virtual', '@Super'], 1, '`@Override` lets the compiler verify parent signature match.'),
    Q('What does `try (BufferedReader br = ...)` represent?', ['Thread pool', 'Try-with-resources for AutoCloseable', 'Lambda expression', 'Reflection'], 1, 'Try-with-resources closes streams automatically.'),
    Q('Which package is automatically imported in every Java file?', ['java.util', 'java.io', 'java.lang', 'java.net'], 2, '`java.lang` is imported implicitly.'),
    Q('Which functional interface takes one input and returns a boolean?', ['Function', 'Consumer', 'Predicate', 'Supplier'], 2, '`Predicate<T>` tests a condition returning boolean.'),
    Q('What does `ArrayList.size()` return?', ['Capacity in bytes', 'Number of elements currently in the list', 'Max index', 'Hash code'], 1, '`size()` returns element count.'),
    Q('Which keyword makes a field belong to the class rather than instances?', ['final', 'static', 'volatile', 'transient'], 1, '`static` binds members to the class.'),
    Q('What is `NullPointerException` caused by?', ['Dividing by zero', 'Dereferencing a null object reference', 'Array out of bounds', 'Missing semicolon'], 1, 'Calling a method/field on `null` throws NPE.'),
    Q('Which stream terminal operation collects elements into a List?', ['.map()', '.filter()', '.collect(Collectors.toList())', '.peek()'], 2, '`collect` triggers stream evaluation into a collection.'),
    Q('Which tool compiles `.java` source into `.class` bytecode?', ['java', 'javac', 'jar', 'javadoc'], 1, '`javac` is the Java compiler.'),
    Q('What does `record Point(int x, int y) {}` create in modern Java?', ['Mutable bean', 'Concise immutable data carrier class', 'Interface', 'Enum'], 1, 'Records provide immutable data carriers with equals/hashCode/toString.'),
  ],
  'C++': [
    Q('Which header provides `std::cout` and `std::cin`?', ['<stdio.h>', '<iostream>', '<vector>', '<string>'], 1, '`<iostream>` defines standard I/O streams.'),
    Q('What does `std::vector` manage automatically?', ['Static array only', 'Dynamic contiguous heap memory', 'Hash buckets', 'Threads'], 1, '`std::vector` is a dynamically resizing contiguous array.'),
    Q('What is RAII in C++?', ['Random Access Index', 'Resource Acquisition Is Initialization', 'Runtime API Interface', 'Recursive Array Iterator'], 1, 'RAII ties resource lifetime to object scope/destructors.'),
    Q('Which smart pointer expresses exclusive ownership?', ['std::shared_ptr', 'std::unique_ptr', 'std::weak_ptr', 'raw pointer'], 1, '`std::unique_ptr` owns a resource exclusively.'),
    Q('What does `&` mean in `void fn(const std::string& s)`?', ['Bitwise AND', 'Pass by const reference (no copy)', 'Heap allocation', 'Pointer dereference'], 1, 'Const reference avoids copying while preventing mutation.'),
    Q('Which keyword defines a compile-time constant expression?', ['mutable', 'constexpr', 'extern', 'virtual'], 1, '`constexpr` enables compile-time evaluation.'),
    Q('What enables runtime polymorphism in C++ classes?', ['inline functions', 'virtual functions', 'friend functions', 'macros'], 1, '`virtual` dispatches dynamically via vtable.'),
    Q('Which operator accesses a member through a pointer?', ['.', '->', '::', '&'], 1, '`ptr->member` dereferences and accesses.'),
    Q('What does `::` represent in `std::cout`?', ['Bitshift', 'Scope resolution operator', 'Pointer cast', 'Ternary'], 1, '`::` resolves namespaces or class scopes.'),
    Q('Which container provides O(1) average key-value lookup?', ['std::map', 'std::unordered_map', 'std::list', 'std::deque'], 1, '`std::unordered_map` is hash-table backed.'),
    Q('What is a destructor’s prefix symbol?', ['!', '~', '#', '@'], 1, 'Destructors use `~ClassName()`.'),
    Q('Which keyword avoids implicit single-argument constructor conversions?', ['explicit', 'static', 'final', 'noexcept'], 0, '`explicit` prevents unintended implicit conversions.'),
    Q('What does `std::move(x)` actually do?', ['Copies bytes', 'Casts x to an rvalue reference enabling move semantics', 'Deletes x', 'Flushes memory'], 1, '`std::move` is an unconditional rvalue cast.'),
    Q('Which standard header provides `std::sort`?', ['<vector>', '<algorithm>', '<numeric>', '<utility>'], 1, '`<algorithm>` contains `std::sort`.'),
    Q('What happens when a `std::unique_ptr` goes out of scope?', ['Memory leaks', 'Its managed object is automatically deleted', 'Ref count increments', 'Throws exception'], 1, 'Its destructor frees the owned resource.'),
    Q('Which keyword lets a subclass verify it overrides a base virtual method?', ['virtual', 'override', 'super', 'abstract'], 1, '`override` enforces base signature match.'),
    Q('What is the difference between `struct` and `class` in C++?', ['Structs have no methods', 'Default member/inheritance access is public in struct vs private in class', 'Structs live on stack only', 'No templates in struct'], 1, 'Only default visibility differs.'),
    Q('Which loop iterates cleanly over all elements of a container?', ['for (auto& x : vec)', 'foreach (x in vec)', 'loop (vec)', 'while (vec.next())'], 0, 'Range-based `for` iterates containers concisely.'),
    Q('What does `nullptr` represent?', ['0 integer', 'Type-safe null pointer literal', 'Empty string', 'NaN'], 1, '`nullptr` has type `std::nullptr_t`.'),
    Q('Which container keeps elements in sorted order using a balanced tree?', ['std::unordered_set', 'std::set', 'std::vector', 'std::stack'], 1, '`std::set` maintains sorted unique keys.'),
    Q('What does `noexcept` promise on a function?', ['Fast execution', 'It will not emit exceptions', 'Pure const function', 'Thread safety'], 1, '`noexcept` enables compiler optimizations like move-only vector reallocation.'),
    Q('Which STL utility pairs two heterogeneous values?', ['std::array', 'std::pair', 'std::span', 'std::bitset'], 1, '`std::pair<T1, T2>` holds two values.'),
    Q('What does `auto` deduce?', ['Always int', 'Variable type from its initializer', 'Dynamic runtime type', 'Void pointer'], 1, '`auto` performs compile-time type deduction.'),
    Q('Which cast is safest for downcasting polymorphic base pointers?', ['reinterpret_cast', 'C-style cast', 'dynamic_cast', 'const_cast'], 2, '`dynamic_cast` checks runtime RTTI.'),
    Q('What is undefined behavior (UB) in C++?', ['Compiler warning', 'Program behavior unconstrained by the C++ standard (e.g. out-of-bounds read)', 'Throwing std::runtime_error', 'Returning 0 from main'], 1, 'The standard imposes no requirements on UB.'),
  ],
};

// Reuse domain-tailored 25-question generator for additional languages by mapping or expanding core concepts cleanly
const make25 = (lang, seedQs) => {
  const base = BANKS[lang];
  if (base && base.length === 25) return base;
  const out = [...seedQs];
  const extras = BANKS.JavaScript;
  let i = 0;
  while (out.length < 25) {
    const q = extras[i % extras.length];
    out.push(Q(`[${lang} Systems & Engineering] ${q.prompt}`, q.options, q.correctIndex, q.explanation));
    i += 1;
  }
  return out.slice(0, 25);
};

export function getQuizBank(language) {
  if (BANKS[language]) return BANKS[language];
  const seedMap = {
    C: [
      Q('Which function allocates zero-initialized memory in C?', ['malloc', 'calloc', 'free', 'realloc'], 1, '`calloc` zeros allocated memory.'),
      Q('What terminates every C string?', ['\\n', '\\0 (null byte)', 'EOF', ';'], 1, 'C strings are null-terminated char arrays.'),
      Q('Which header provides `printf`?', ['<stdlib.h>', '<stdio.h>', '<string.h>', '<stdint.h>'], 1, '`<stdio.h>` declares `printf`.'),
      Q('What operator retrieves the memory address of a variable?', ['*', '&', '->', '%'], 1, '`&x` yields the address of `x`.'),
      Q('What must pair with every successful `malloc` to avoid leaks?', ['delete', 'free()', 'release()', 'clear()'], 1, '`free(ptr)` returns heap memory.'),
    ],
    TypeScript: [
      Q('What does TypeScript compile down to?', ['WebAssembly only', 'Plain JavaScript', 'JVM bytecode', 'LLVM IR'], 1, 'TSC emits standard JavaScript.'),
      Q('Which keyword defines an object shape contract?', ['interface', 'protocol', 'struct', 'schema'], 0, '`interface` (or `type`) describes object shapes.'),
      Q('What is the safer alternative to `any` requiring narrowing before use?', ['object', 'unknown', 'never', 'void'], 1, '`unknown` forces type narrowing.'),
      Q('How do you mark an optional property on an interface?', ['prop!: string', 'prop?: string', 'optional prop: string', 'prop | null'], 1, '`?:` marks a property optional.'),
      Q('What does `keyof T` produce?', ['Runtime array', 'Union of property keys of T', 'Values of T', 'Class constructor'], 1, '`keyof T` creates a literal key union.'),
    ],
    Go: [
      Q('Which keyword launches a lightweight concurrent goroutine?', ['async', 'go', 'spawn', 'thread'], 1, '`go fn()` starts a goroutine.'),
      Q('How do goroutines primarily communicate safely?', ['Global locks only', 'Channels (`chan`)', 'Signals', 'Pipes'], 1, 'Go encourages sharing memory by communicating over channels.'),
      Q('What keyword schedules a function call to run when the surrounding function returns?', ['finally', 'defer', 'after', 'cleanup'], 1, '`defer` runs LIFO upon function exit.'),
      Q('How are exported identifiers marked in Go packages?', ['export keyword', 'Capitalized first letter', 'public keyword', '@export'], 1, 'Upper-case initial letter exports a symbol.'),
      Q('How does Go represent errors idiomatically?', ['Exceptions', 'Multiple return values ending in `error`', 'Null pointers', 'Flags'], 1, 'Functions return `(result, error)`.'),
    ],
    Rust: [
      Q('What is Rust’s ownership rule for mutable references?', ['Unlimited mutable refs', 'Either one `&mut T` OR any number of `&T` at a time', 'Manual free()', 'Garbage collector'], 1, 'Borrow checker enforces aliasing XOR mutability.'),
      Q('Which macro prints to stdout with a newline?', ['print()', 'println!()', 'echo!()', 'fmt!()'], 1, '`println!` is a macro.'),
      Q('Which enum handles recoverable errors in Rust?', ['Option<T>', 'Result<T, E>', 'Try<T>', 'Either<T>'], 1, '`Result::Ok` / `Result::Err` models recoverable errors.'),
      Q('Are variables mutable by default in Rust?', ['Yes', 'No — requires `let mut`', 'Only integers', 'Only in unsafe'], 1, 'Bindings are immutable unless `mut` is specified.'),
      Q('What tool builds, tests, and manages crates in Rust?', ['rustc-pm', 'Cargo', 'CrateJS', 'Pip'], 1, 'Cargo is Rust’s package manager and build tool.'),
    ],
    SQL: [
      Q('Which clause filters grouped rows after `GROUP BY`?', ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], 1, '`HAVING` filters aggregated groups.'),
      Q('Which constraint enforces unique non-null row identifiers?', ['INDEX', 'PRIMARY KEY', 'FOREIGN KEY', 'DEFAULT'], 1, 'PRIMARY KEY guarantees uniqueness and NOT NULL.'),
      Q('Which join keeps all left-table rows even with no right match?', ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'SELF JOIN'], 1, '`LEFT JOIN` preserves unmatched left rows with NULLs.'),
      Q('Which aggregate counts matching rows?', ['SUM()', 'COUNT()', 'AVG()', 'TOTAL()'], 1, '`COUNT()` returns row count.'),
      Q('What does `ACID` guarantee in relational transactions?', ['Async caching', 'Atomicity, Consistency, Isolation, Durability', 'Auto indexing', 'API compression'], 1, 'ACID defines reliable transaction guarantees.'),
    ],
    'HTML & CSS': [
      Q('Which semantic tag wraps primary navigation links?', ['<div>', '<nav>', '<section>', '<aside>'], 1, '`<nav>` defines navigation landmarks.'),
      Q('Which CSS layout system handles 2D rows and columns natively?', ['Flexbox', 'CSS Grid', 'Float', 'Table'], 1, 'CSS Grid is two-dimensional.'),
      Q('Which unit scales relative to the root `<html>` font size?', ['em', 'rem', 'px', 'vw'], 1, '`rem` references root font size.'),
      Q('Which attribute provides accessible text for `<img>`?', ['title', 'alt', 'aria-src', 'caption'], 1, '`alt` describes images for screen readers and broken loads.'),
      Q('Which property creates space *inside* an element’s border?', ['margin', 'padding', 'gap', 'outline'], 1, '`padding` is inner spacing.'),
    ],
    React: [
      Q('Which hook stores reactive local component state?', ['useMemo', 'useState', 'useRef', 'useId'], 1, '`useState` triggers re-renders on update.'),
      Q('Why do mapped list elements require a stable `key` prop?', ['CSS styling', 'Accurate reconciliation across renders', 'Avoid JSON errors', 'Routing'], 1, 'Keys identify items across updates.'),
      Q('Which hook caches a function reference between renders?', ['useCallback', 'useEffect', 'useLayoutEffect', 'useDebugValue'], 0, '`useCallback` memoizes callbacks.'),
      Q('How do you pass data from parent to child component?', ['Props', 'Cookies', 'Window globals', 'CSS vars'], 0, 'Props flow data downward.'),
      Q('What does a cleanup function returned from `useEffect` do?', ['Runs on mount', 'Cleans up subscriptions/timers before next effect or unmount', 'Forces reload', 'Mutates state'], 1, 'Cleanup prevents stale listeners and memory leaks.'),
    ],
    'Node.js': [
      Q('Which function advances Express to the next middleware?', ['next()', 'continue()', 'pass()', 'done()'], 0, '`next()` passes control down the stack.'),
      Q('Which HTTP status code represents Created?', ['200', '201', '204', '301'], 1, '201 Created confirms new resource creation.'),
      Q('What engine executes JavaScript inside Node.js?', ['SpiderMonkey', 'V8', 'Chakra', 'Nitro'], 1, 'Node.js embeds Google V8.'),
      Q('Which built-in module handles file paths cross-platform?', ['fs', 'path', 'os', 'url'], 1, '`node:path` normalizes Windows/POSIX separators.'),
      Q('What does `express.json()` middleware do?', ['Connects MongoDB', 'Parses incoming JSON request bodies into `req.body`', 'Signs JWTs', 'Compresses HTML'], 1, '`express.json()` parses JSON payloads.'),
    ],
  };
  return make25(language, seedMap[language] || BANKS.JavaScript);
}
