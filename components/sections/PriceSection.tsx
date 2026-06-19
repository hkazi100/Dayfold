"use client"

import { motion } from "framer-motion"

const TIERS = [
  { name: "Audit", price: "$2,500", period: "one-time", features: ["Full ops audit", "Automation roadmap", "ROI projection", "30-day support"] },
  { name: "Build", price: "$12,000", period: "per project", features: ["Custom agent development", "n8n/Make implementation", "Integration setup", "Team training", "90-day support"] },
  { name: "Manage", price: "$3,500", period: "/month", features: ["Agent monitoring", "Performance optimization", "Monthly new workflows", "Priority support", "Quarterly reviews"] },
]

export default function PriceSection() {
  return (
    <section className="relative py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-4xl md:text-6xl font-light tracking-tight text-center mb-16"
          style={{ color: "#ffffff", fontFamily: '"EB Garamond", serif' }}
        >
          Simple, transparent pricing
        </motion.h2>
        <div className="grid md:grid-cols-3 gap-8">
          {TIERS.map((tier, i) => (
            <motion.div
              key={tier.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-8 rounded-xl"
              style={{ backgroundColor: "#080808", border: "1px solid #1a1a1a" }}
            >
              <h3 className="text-xl font-mono uppercase tracking-wider mb-2" style={{ color: "#00ff87" }}>
                {tier.name}
              </h3>
              <div className="mb-6">
                <span className="text-4xl md:text-5xl font-light" style={{ color: "#ffffff" }}>
                  {tier.price}
                </span>
                <span className="text-sm" style={{ color: "#666666" }}>
                  {tier.period}
                </span>
              </div>
              <ul className="space-y-3 mb-8">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2" style={{ color: "#cccccc" }}>
                    <span style={{ color: "#00ff87" }}>→</span>
                    {feature}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}