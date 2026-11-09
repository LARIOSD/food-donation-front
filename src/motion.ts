import type { Transition, Variants } from 'framer-motion'

export const easeOut = 'easeOut' as const

export const pageItemVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: easeOut },
  },
}

export const pageItemReducedVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { duration: 0.12, ease: easeOut },
  },
}

export const pageContainerVariants: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.04 },
  },
}

export const pageContainerReducedVariants: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0 },
  },
}

export const ticketEnter = {
  initial: { opacity: 0, x: 24 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -8 },
  transition: { duration: 0.28, ease: easeOut },
}

export const ticketEnterReduced = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.12, ease: easeOut },
}

export const layoutTransition: Transition = {
  duration: 0.2,
  ease: easeOut,
}

export const counterCross = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.2, ease: easeOut },
}

export const dialogMotion = {
  initial: { opacity: 0, scale: 0.98 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.98 },
  transition: { duration: 0.22, ease: easeOut },
}

export const dialogMotionReduced = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.12, ease: easeOut },
}

export const timelineStepTransition = (index: number, reduced: boolean): Transition => ({
  duration: reduced ? 0.12 : 0.2,
  delay: reduced ? 0 : index * 0.03,
  ease: easeOut,
})

export const toastMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0 },
  transition: { duration: 0.2, ease: easeOut },
}

export const toastMotionReduced = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.12, ease: easeOut },
}

export const listStaggerContainer: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.03 },
  },
}

export const listStaggerContainerReduced: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0 },
  },
}

export const listStaggerItem: Variants = {
  hidden: { opacity: 0, y: 6 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: easeOut },
  },
}

export const listStaggerItemReduced: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { duration: 0.12, ease: easeOut },
  },
}

export const submitPulse = {
  animate: { opacity: [1, 0.72, 1] },
  transition: { duration: 0.9, ease: easeOut, repeat: Infinity },
}

export const submitPulseReduced = {
  animate: { opacity: 0.85 },
  transition: { duration: 0 },
}

export const assistantExpandTransition = {
  duration: 0.2,
  ease: easeOut,
}
