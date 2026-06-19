"use client"

import { motion } from "framer-motion"
import Link from "next/link"

export default function CtaSection() {
  return (
    <section className="relative py-20 px-6">
      <div className="max-w-3xl mx-auto text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-4xl md:text-6xl font-light tracking-tight mb-8"
          style={{ color: "#ffffff", fontFamily: '"EB Garamond", serif' }}
        >
          Ready to fold time?
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="text-lg mb-12 max-w-xl mx-auto"
          style={{ color: "#666666", lineHeight: 1.7 }}
        >
          Book a free ops audit. We'll map your workflows and show you exactly what can be automated.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link
            href="https://cal.com/dayfold/audit"
            target="_blank"
            rel="noopener noreferrer"
            className="px-8 py-4 text-sm uppercase tracking-wider transition-colors"
            style={{
              backgroundColor: "#00ff87",
              color: "#000000",
              borderRadius: "4px",
              minWidth: 200,
            }}
          >
            Book Free Audit
          </Link>
          <Link
            href="/simulate"
            className="px-8 py-4 text-sm uppercase tracking-wider transition-colors border border-[#1a1a1a]"
            style={{ color: "#ffffff", borderRadius: "4px", minWidth: 200 }}
          >
            Run Simulation
          </Link>
        </motion.div>
      </div>
    </section>
  )
}