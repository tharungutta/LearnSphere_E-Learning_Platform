import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export const SUPPORTED_LANGUAGES = [
  { id: 'javascript', label: 'JavaScript (Node 20)', wandbox: 'nodejs-20.17.0', ext: 'js' },
  { id: 'python', label: 'Python 3', wandbox: 'cpython-head', ext: 'py' },
  { id: 'java', label: 'Java (OpenJDK 22)', wandbox: 'openjdk-jdk-22+36', ext: 'java' },
  { id: 'c', label: 'C (GCC)', wandbox: 'gcc-head-c', ext: 'c' },
  { id: 'cpp', label: 'C++ (G++)', wandbox: 'gcc-head', ext: 'cpp' },
];

export async function executeIsolatedCode({ language, sourceCode, stdin = '' }) {
  if (!env.enableCodeExec) {
    throw new AppError(503, 'Code execution is disabled in server configuration.');
  }
  const spec = SUPPORTED_LANGUAGES.find((l) => l.id === language);
  if (!spec) throw new AppError(400, `Unsupported language: ${language}`);

  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);

  try {
    // Wandbox handles Java public class Main cleanly when filename isn't conflicting or class is Main
    const res = await fetch('https://wandbox.org/api/compile.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        compiler: spec.wandbox,
        code: String(sourceCode || ''),
        stdin: String(stdin || ''),
      }),
    });

    if (!res.ok) {
      throw new AppError(502, `Execution sandbox returned HTTP ${res.status}.`);
    }

    const data = await res.json();
    const compileErr = data.compiler_error || '';
    const stdout = String(data.program_output || data.program_message || '').slice(0, 20000);
    const stderr = String(compileErr || data.program_error || '').slice(0, 10000);
    const exitCode = Number(data.status ?? 0);
    const status = compileErr ? 'Compilation Error' : exitCode !== 0 ? 'Runtime Error' : 'Accepted';

    return {
      status,
      stdout,
      stderr,
      executionTimeMs: Date.now() - started,
      memoryKb: 0,
    };
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(503, `Isolated execution sandbox is temporarily unreachable (${err.message}).`);
  } finally {
    clearTimeout(timer);
  }
}
