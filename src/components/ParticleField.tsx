import { Blur, Canvas, Circle, Fill, Group, RadialGradient, useClock, vec } from '@shopify/react-native-skia';
import React, { useMemo } from 'react';
import { Dimensions } from 'react-native';
import { useMood } from '../context/MoodContext';

const { width, height } = Dimensions.get('window');

export default function ParticleField() {
  const clock = useClock();
  const { moodData } = useMood();
  const particles = useMemo(() => Array.from({ length: 80 }).map(() => ({ x: Math.random() * width, y: Math.random() * height, r: Math.random() * 1.8 + 0.3, speedX: (Math.random() - 0.5) * 0.1, speedY: (Math.random() - 0.5) * 0.1, opacity: Math.random() * 0.5 + 0.2 })), []);

  return (
    <Canvas style={{ position: 'absolute', width, height }}>
      <Fill color="#050510" />
      <RadialGradient c={vec(width/2, height*0.35)} r={height*0.6} colors={[`${moodData.backgroundColor}ee`, 'transparent']} />
      <Group>
        {particles.map((p, i) => {
          const t = clock.current / 1000;
          const x = ((p.x + p.speedX * t * 15) % width + width) % width;
          const y = ((p.y + p.speedY * t * 15) % height + height) % height;
          return <Circle key={i} cx={x} cy={y} r={p.r} color={moodData.particleColor} opacity={p.opacity} />;
        })}
      </Group>
      <Blur blur={0.8} />
    </Canvas>
  );
}