import { useState } from 'react';
import type { ComponentKind } from '../domain/circuitSchema';
import ledImg from '../../../assets/images/comp_led_resistor_1797704780168.jpg';
import servoImg from '../../../assets/images/comp_sg90_servo_1797704780813.jpg';
import sonarImg from '../../../assets/images/comp_hcsr04_sonar_1797704781948.jpg';
import oledImg from '../../../assets/images/comp_ssd1306_oled_1797704782661.jpg';
import dhtImg from '../../../assets/images/comp_dht22_sensor_1797704782265.jpg';
import buttonImg from '../../../assets/images/comp_push_button_1797704782143.jpg';

const PHOTO_MAP: Partial<Record<ComponentKind, string>> = {
  led: ledImg,
  servo: servoImg,
  ultrasonic: sonarImg,
  oled: oledImg,
  dht22: dhtImg,
  button: buttonImg,
};

function FallbackSvg({ kind }: { kind: ComponentKind }) {
  if (kind === 'pot') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full bg-[#0F141E]" aria-hidden="true">
        <rect x="14" y="28" width="36" height="22" rx="4" fill="#1D4ED8" stroke="#60A5FA" strokeWidth="1.5" />
        <rect x="20" y="50" width="3" height="9" fill="#CBD5E1" />
        <rect x="30.5" y="50" width="3" height="9" fill="#CBD5E1" />
        <rect x="41" y="50" width="3" height="9" fill="#CBD5E1" />
        <circle cx="32" cy="24" r="14" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.5" />
        <line x1="32" y1="24" x2="32" y2="12" stroke="#F8FAFC" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'buzzer') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full bg-[#0F141E]" aria-hidden="true">
        <circle cx="32" cy="30" r="20" fill="#181C24" stroke="#475569" strokeWidth="2" />
        <circle cx="32" cy="30" r="6" fill="#0B0E14" stroke="#D4AF37" strokeWidth="2" />
        <text x="32" y="18" textAnchor="middle" fill="#E2E8F0" fontSize="9" fontFamily="monospace">+</text>
        <rect x="23" y="49" width="3" height="9" fill="#CBD5E1" />
        <rect x="38" y="49" width="3" height="9" fill="#CBD5E1" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className="w-full h-full bg-[#0F141E]" aria-hidden="true">
      <rect x="14" y="14" width="36" height="36" rx="6" fill="#162033" stroke="#3B82F6" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="8" fill="#3B82F6" fillOpacity="0.45" />
    </svg>
  );
}

/** Studio photo thumbnail with resilient SVG fallback for the 3D Lab component sidebar. */
export function ComponentThumb({ kind, alt }: { kind: ComponentKind; alt: string }) {
  const [failed, setFailed] = useState(false);
  const src = PHOTO_MAP[kind];

  return (
    <div className="w-11 h-11 rounded-md overflow-hidden border border-[#242E42] bg-[#0F141E] shrink-0">
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
          draggable={false}
        />
      ) : (
        <FallbackSvg kind={kind} />
      )}
    </div>
  );
}
