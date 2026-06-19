"use client"

import { motion } from "framer-motion"

export default function QuestionSection() {
  return (
    <section className="relative py-20 px-6" style={{ minHeight: "100vh" }}>
      <div className="max-w-4xl mx-auto text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-4xl md:text-6xl font-light tracking-tight mb-8"
          style={{ color: "#ffffff", fontFamily: '"EB Garamond", serif' }}
        >
          What if your ops ran themselves?
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="text-lg md:text-xl max-w-2xl mx-auto"
          style={{ color: "#666666", lineHeight: 1.7 }}
        >
          Most agencies spend 60% of their time on manual operations. We build agentic systems that handle the work — so your team can focus on strategy.
        </motion.p>
      </div>
    </section>
  )
}