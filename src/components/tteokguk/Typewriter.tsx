"use client";

import { useEffect, useMemo, useState } from "react";

const DEFAULT_MS = 36;

/**
 * 한 글자씩 타자기.
 * 텍스트가 바뀌면 부모에서 key 를 바꿔 새로 마운트해 주세요.
 */
export function useTypewriter(text: string, speedMs = DEFAULT_MS) {
  const chars = useMemo(() => Array.from(text), [text]);
  const [n, setN] = useState(0);
  const done = n >= chars.length;

  useEffect(() => {
    if (n >= chars.length) return;
    const id = setTimeout(() => setN((v) => v + 1), speedMs);
    return () => clearTimeout(id);
  }, [n, chars, speedMs]);

  return {
    shown: chars.slice(0, n).join(""),
    done,
    reveal: () => setN(chars.length),
  };
}
