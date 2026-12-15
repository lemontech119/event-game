/** 은은하게 내리는 눈 (랜덤 없이 계산식으로 위치를 정해요) */
export function Snow() {
  const flakes = Array.from({ length: 22 }, (_, i) => i);
  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
      {flakes.map((i) => {
        const size = 5 + (i % 4) * 3;
        return (
          <span
            key={i}
            className="animate-snow absolute -top-4 rounded-full bg-white"
            style={{
              left: ((i * 37) % 100) + "%",
              width: size,
              height: size,
              opacity: 0.55 + (i % 3) * 0.15,
              boxShadow: "0 0 4px #9ec5e8",
              animationDelay: ((i * 0.9) % 8) + "s",
              animationDuration: 8 + (i % 5) * 2 + "s",
            }}
          />
        );
      })}
    </div>
  );
}
