"use client"

import { motion } from "framer-motion"
import { useCountUp } from "@/hooks/useCountUp"

const STATS = [
  { label: "Hours saved monthly", value: 2400, suffix: "+" },
  { label: "Workflows automated", value: 47, suffix: "" },
  { label: "Error reduction", value: 94, suffix: "%" },
  { label: "Agencies served", value: 180, suffix: "+" },
]

export default function CounterSection() {
  return (
    <section className="relative py-20 px-6" style={{ backgroundColor: "#080808" }}>
      <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
        {STATS.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="text-center"
          >
            <div className="text-4xl md:text-6xl font-mono font-light mb-2" style={{ color: "#00ff87" }}>
              <CountUp value={stat.value} suffix={stat.suffix} />
            </div>
            <div className="text-sm uppercase tracking-wider" style={{ color: "#666666" }}>
              {stat.label}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

function CountUp({ value, suffix }: { value: number; suffix: string }) {
  const count = useCountUp(value, { duration: 2 })
  return (
    <span>{count.toLocaleString()}{suffix}</span>
  )
}