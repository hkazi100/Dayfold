"use client"

import { motion } from "framer-motion"

export default function SpreadSection() {
  return (
    <section className="relative py-20 px-6" style={{ backgroundColor: "#080808" }}>
      <div className="max-w-6xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-4xl md:text-6xl font-light tracking-tight text-center mb-16"
          style={{ color: "#ffffff", fontFamily: '"EB Garamond", serif' }}
        >
          The DAYFOLD spread
        </motion.h2>
        <div className="grid md:grid-cols-2 gap-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h3 className="text-2xl font-mono uppercase tracking-wider mb-6" style={{ color: "#00ff87" }}>
              Before
            </h3>
            <ul className="space-y-4" style={{ color: "#cccccc", lineHeight: 1.8 }}>
              <li>→ 40+ hrs/week manual ops</li>
              <li>→ Inconsistent quality</li>
              <li>→ Team burnout</li>
              <li>→ Missed deadlines</li>
              <li>→ No visibility</li>
            </ul>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h3 className="text-2xl font-mono uppercase tracking-wider mb-6" style={{ color: "#00ff87" }}>
              After
            </h3>
            <ul className="space-y-4" style={{ color: "#cccccc", lineHeight: 1.8 }}>
              <li>→ 90% automated</li>
              <li>→ Consistent output</li>
              <li>→ Team focused on strategy</li>
              <li>→ Real-time dashboards</li>
              <li>→ Full audit trail</li>
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  )
}