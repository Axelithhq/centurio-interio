"use client";

import React from "react";
import PageHeader from "@/components/PageHeader";
import BeforeAfterSlider from "@/components/BeforeAfterSlider";
import PrivateEngagementSection from "@/components/PrivateEngagementSection";

export default function RevelationsPage() {
  return (
    <>
      {/* ===== 1. PAGE HEADER ===== */}
      <PageHeader
        title="Interior Revelations"
        subtitle="Compare finish, lighting and material choices in our interior design studies."
      />

      {/* ===== 2. BEFORE & AFTER TRANSFORMATIONS SECTION ===== */}
      <BeforeAfterSlider />

      {/* ===== 3. PRIVATE CONSULTATION ===== */}
      <PrivateEngagementSection />
    </>
  );
}
