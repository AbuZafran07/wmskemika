-- Rekomendasi kalibrasi selanjutnya + catatan BAST per alat (khusus BAST, tidak tampil di sertifikat)
ALTER TABLE public.sales_order_items
  ADD COLUMN IF NOT EXISTS next_calibration_recommendation text NOT NULL DEFAULT 'none',
  ADD COLUMN IF NOT EXISTS bast_special_note text NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'sales_order_items_next_cal_reco_chk'
  ) THEN
    ALTER TABLE public.sales_order_items
      ADD CONSTRAINT sales_order_items_next_cal_reco_chk
      CHECK (next_calibration_recommendation IN ('none', 'not_recommended', '6_months', '12_months'));
  END IF;
END $$;
