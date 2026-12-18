import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Banknote, CheckCircle2, FilePlus2, QrCode, Smartphone, X } from 'lucide-react';
import { CHARGES_PLANS, PAYMENT_METHODS } from './jobPosterConstants';
import { useLanguage } from '../../context/LanguageContext';

const PAYMENT_ICONS = {
  Cash: Banknote,
  UPI: QrCode,
  PhonePe: Smartphone
};

export default function JobPosterChargesModal({
  open,
  selectedPlanId,
  onSelectPlanId,
  selectedPaymentMethod,
  onSelectPaymentMethod,
  onClose,
  onConfirmPayment,
  onOpenPostForm
}) {
  const { ui } = useLanguage();
  const ep = ui.employerPanel;

  useEffect(() => {
    if (typeof document === 'undefined' || !open) return undefined;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [open]);

  if (!open) return null;

  const activePlan =
    CHARGES_PLANS.find((plan) => plan.id === selectedPlanId) || CHARGES_PLANS[0];
  const activePlanText = activePlan.isUnlimited
    ? `₹${activePlan.price} — ${ep.unlimitedJobPosts}`
    : `₹${activePlan.price} — ${activePlan.jobs} ${
        activePlan.jobs === 1 ? ep.jobPostSingular : ep.jobPostPlural
      }`;
  const activeMethodLabel = ep.paymentMethods?.[selectedPaymentMethod]?.label || selectedPaymentMethod;

  return (
    <motion.div
      className="modal-backdrop cs-charges-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Job Post Charges Plan"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <motion.div
        className="modal-box cs-charges-modal cs-charges-modal-decorated"
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 340, damping: 28 }}
      >
        <div className="cs-charges-top-accent" aria-hidden="true" />
        <button
          type="button"
          onClick={onClose}
          className="modal-close-btn"
          aria-label="Close Charges Plan"
        >
          <X className="icon-md" />
        </button>

        <span className="modal-badge">{ep.chargesBadge}</span>
        <h3 className="modal-title">{ep.chargesTitle}</h3>
        <p className="modal-subtitle">{ep.chargesSub}</p>

        <form onSubmit={onConfirmPayment} className="cs-charges-form">
          <div className="cs-charges-section">
            <div className="cs-charges-section-label">{ep.chargesStep1}</div>
            <div className="cs-charges-plan-grid" role="radiogroup" aria-label="Charges Plans">
              {CHARGES_PLANS.map((plan) => {
                const isSelected = plan.id === activePlan.id;
                return (
                  <motion.button
                    key={plan.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onSelectPlanId(plan.id)}
                    className={`cs-charges-plan-card ${isSelected ? 'is-selected' : ''} ${plan.isUnlimited ? 'is-unlimited' : ''}`}
                    whileHover={{ y: -2, scale: 1.015 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                  >
                    <div className="cs-charges-plan-price">₹{plan.price}</div>
                    <div className="cs-charges-plan-jobs-wrap">
                      <span className="cs-charges-plan-jobs">
                        {plan.isUnlimited
                          ? ep.unlimitedJobPosts
                          : `${plan.jobs} ${plan.jobs === 1 ? ep.jobPostSingular : ep.jobPostPlural}`}
                      </span>
                      {isSelected && <CheckCircle2 className="icon-xs cs-charges-plan-check" />}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="cs-charges-section">
            <div className="cs-charges-section-label">{ep.chargesStep2}</div>
            <div className="cs-charges-payment-grid" role="radiogroup" aria-label="Payment Methods">
              {PAYMENT_METHODS.map((method) => {
                const Icon = PAYMENT_ICONS[method.id] || QrCode;
                const isSelected = selectedPaymentMethod === method.id;
                const localizedMethod = ep.paymentMethods?.[method.id] || method;
                return (
                  <motion.button
                    key={method.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onSelectPaymentMethod(method.id)}
                    className={`cs-charges-payment-card ${isSelected ? 'is-selected' : ''}`}
                    whileHover={{ y: -3, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                  >
                    <span className="cs-charges-payment-icon-wrap">
                      <Icon className="icon-md" />
                    </span>
                    <span className="cs-charges-payment-name">{localizedMethod.label}</span>
                    <span className="cs-charges-payment-desc">{localizedMethod.desc}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="cs-charges-summary-bar">
            <span>
              {ep.chargesSelected} <strong>{activePlanText}</strong>
            </span>
            <span>
              {ep.chargesMethod} <strong>{activeMethodLabel}</strong>
            </span>
          </div>

          <div className="cs-charges-actions">
            <motion.button
              type="button"
              onClick={onOpenPostForm || onClose}
              className="cs-dash-btn cs-charges-open-form-btn"
              whileHover={{ scale: 1.015, y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 360, damping: 22 }}
            >
              <FilePlus2 className="icon-sm" />
              <span>Post Job Form</span>
            </motion.button>

            <motion.button
              type="submit"
              className="cs-dash-btn cs-dash-btn-primary cs-charges-submit-btn cs-shimmer-btn"
              whileHover={{ scale: 1.015, y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 360, damping: 22 }}
            >
              <CheckCircle2 className="icon-sm" />
              <span>{ep.chargesConfirmBtn}</span>
            </motion.button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
