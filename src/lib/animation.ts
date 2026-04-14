export const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
    },
  },
};

export const scaleVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.6,
    },
  },
};

export const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.5,
    },
  },
};

export const slideUpVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
    },
  },
};

export const mobileMenuVariants = {
  closed: {
    y: "-100%",
    opacity: 0,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 40,
    },
  },
  open: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 40,
    },
  },
};

export const mobileItemVariants = {
  hidden: { opacity: 0, y: -10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
    },
  },
};

export const topLine = {
  open: {
    rotate: 45,
    y: 3,
    transition: { duration: 0.25, ease: "easeInOut" },
  },
  closed: {
    rotate: 0,
    y: -7,
    transition: { duration: 0.25, ease: "easeInOut" },
  },
};

export const middleLine = {
  open: {
    opacity: 0,
    transition: { duration: 0.15, ease: "easeInOut" },
  },
  closed: {
    opacity: 1,
    transition: { duration: 0.15, ease: "easeInOut" },
  },
};

export const bottomLine = {
  open: {
    rotate: -45,
    y: 2,
    transition: { duration: 0.25, ease: "easeInOut" },
  },
  closed: {
    rotate: 0,
    y: 7,
    transition: { duration: 0.25, ease: "easeInOut" },
  },
};
