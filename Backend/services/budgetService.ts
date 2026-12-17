import { supabase } from "../db/supabase.js";

export const reserveGeminiBudget = async (amount: number) => {
  const { data, error } = await supabase.rpc("reserve_daily_usage", {
    p_amount: amount,
  });

  if (error) {
    throw new Error("Could not check daily AI budget");
  }

  return data === true;
};

export const settleGeminiBudget = async (
  reservedAmount: number,
  actualAmount: number,
) => {
  const { error } = await supabase.rpc("settle_daily_usage", {
    p_reserved_amount: reservedAmount,
    p_actual_amount: actualAmount,
  });

  if (error) {
    throw new Error("Could not update daily AI usage");
  }
};
