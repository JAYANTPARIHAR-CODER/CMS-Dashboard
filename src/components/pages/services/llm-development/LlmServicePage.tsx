"use client";

import React, { useState } from "react";
import LlmThreeScene from "./LlmThreeScene";
import "./llm-service.css";

export default function LlmServicePage() {
  // FAQ Accordion state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    country: "India",
    service: "",
    budget: "Not sure yet",
    brief: "",
    agreePrivacy: true,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex((prev) => (prev === index ? null : index));
  };

  const handlePreFill = (serviceValue: string) => {
    setFormData((prev) => ({
      ...prev,
      service: serviceValue,
    }));
    const contactSection = document.getElementById("contact");
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const timestamp = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
    });

    const customerData = {
      Timestamp: timestamp,
      "Full Name": formData.name.trim(),
      "Work Email": formData.email.trim(),
      Company: formData.company.trim(),
      Country: formData.country,
      "Service Required": formData.service || "General LLM Development",
      "Estimated Budget": formData.budget,
      "Project Brief": formData.brief.trim(),
    };

    // Save fallback copy in local storage
    try {
      const saved = JSON.parse(
        localStorage.getItem("obrive_customer_leads") || "[]",
      );
      saved.push(customerData);
      localStorage.setItem("obrive_customer_leads", JSON.stringify(saved));
    } catch (err) {
      console.warn("LocalStorage save error:", err);
    }

    try {
      await fetch("https://sheetdb.io/api/v1/t0sosmwm1jaji", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: [customerData] }),
      });
    } catch (err) {
      console.warn("SheetDB error:", err);
    } finally {
      setIsSubmitting(false);
      setSubmitSuccess(true);
      setFormData({
        name: "",
        email: "",
        company: "",
        country: "India",
        service: "",
        budget: "Not sure yet",
        brief: "",
        agreePrivacy: true,
      });
    }
  };

  return (
    <div className="llm-service-wrapper">
      <main>
        {/* ── Hero Section (Page 1) ── */}
        <section className="hero-section">
          {/* 3D Three.js WebGL Interactive Canvas */}
          <LlmThreeScene />

          <div className="section-wrap hero-container">
            <div className="hero-content">
              <div className="obrive-badge">
                <img
                  src="/images/rounded-icon.svg"
                  alt="Icon"
                  width="20"
                  height="20"
                />
                <span>CUSTOM LLM DEVELOPMENT SERVICES</span>
              </div>
              <h1>Build intelligent AI around your business.</h1>
              <p className="hero-lede">
                From custom LLM applications and knowledge assistants to AI agents
                and workflow automation, we help turn language models into
                practical digital products.
              </p>
              <div className="hero-actions">
                <a href="#contact" className="btn btn-primary">
                  <span className="btn__icon --1">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 21 22"
                      fill="none"
                    >
                      <path
                        d="M20.2748 11.9173V10.084H19.3581V9.16732H18.4414V8.25065H17.5248V7.33399H16.6081V6.41732H15.6914V5.50065H14.7748V4.58398H13.8581V3.66732H12.9414V2.75065H12.0248V1.83398H11.1081V0.917318H10.1914V1.83398H9.27478V2.75065H8.35811V3.66732H9.27478V4.58398H10.1914V5.50065H11.1081V6.41732H12.0248L12.0248 7.33399H12.9414V8.25065H13.8581V9.16732H0.108114V12.834H13.8581V13.7507H12.9414V14.6673H12.0248V15.584H11.1081V16.5007H10.1914V17.4173H9.27478V18.334H8.35811V19.2507H9.27478V20.1673H10.1914V21.084H11.1081V20.1673H12.0248V19.2507H12.9414V18.334H13.8581V17.4173H14.7748V16.5007H15.6914V15.584H16.6081V14.6673H17.5248V13.7507H18.4414V12.834H19.3581V11.9173H20.2748Z"
                        fill="#CAEDE5"
                      />
                    </svg>
                  </span>
                  <span className="btn__label">Discuss your AI project</span>
                  <span className="btn__icon --2">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 21 22"
                      fill="none"
                    >
                      <path
                        d="M20.2748 11.9173V10.084H19.3581V9.16732H18.4414V8.25065H17.5248V7.33399H16.6081V6.41732H15.6914V5.50065H14.7748V4.58398H13.8581V3.66732H12.9414V2.75065H12.0248V1.83398H11.1081V0.917318H10.1914V1.83398H9.27478V2.75065H8.35811V3.66732H9.27478V4.58398H10.1914V5.50065H11.1081V6.41732H12.0248L12.0248 7.33399H12.9414V8.25065H13.8581V9.16732H0.108114V12.834H13.8581V13.7507H12.9414V14.6673H12.0248V15.584H11.1081V16.5007H10.1914V17.4173H9.27478V18.334H8.35811V19.2507H9.27478V20.1673H10.1914V21.084H11.1081V20.1673H12.0248V19.2507H12.9414V18.334H13.8581V17.4173H14.7748V16.5007H15.6914V15.584H16.6081V14.6673H17.5248V13.7507H18.4414V12.834H19.3581V11.9173H20.2748Z"
                        fill="#CAEDE5"
                      />
                    </svg>
                  </span>
                </a>
                <a href="#services" className="btn btn-outline">
                  Explore capabilities ↓
                </a>
              </div>
              <div className="ticker-badge">
                <span>◎</span> Start with a clear use case. Scale with confidence.
              </div>
            </div>
          </div>

          {/* Hero Bottom 3-Column Highlight Card (PDF Page 1) */}
          <div className="section-wrap hero-bottom-container">
            <div className="hero-bottom-card-wrap">
              <div className="hero-bottom-item">
                <h3>LLM Applications</h3>
                <p>Purpose-built AI products</p>
              </div>
              <div className="hero-bottom-item">
                <h3>RAG & Knowledge AI</h3>
                <p>Answers grounded in your data</p>
              </div>
              <div className="hero-bottom-item">
                <h3>AI Agents</h3>
                <p>Connected business workflows</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── The Opportunity Section (Page 2) ── */}
        <section className="section-pad section-white" id="opportunity">
          <div className="section-wrap">
            <div className="section-header-center">
              <div className="obrive-badge">
                <img
                  src="/images/rounded-icon.svg"
                  alt="Icon"
                  width="24"
                  height="24"
                />
                <span>THE OPPORTUNITY</span>
              </div>
              <h2>
                Your business has the data.
                <br />
                Make it work harder.
              </h2>
              <p>
                Every organization runs on documents, records, customer
                conversations and operational knowledge. LLMs make it practical
                to turn that information into reliable answers, faster workflows
                and better software products.
              </p>
            </div>

            <div className="opportunities-wrap">
              <div className="opportunity-item">
                <div className="opportunity-index">01</div>
                <div className="opportunity-content">
                  <h3>Unstructured data is trapped in silos.</h3>
                  <p>
                    Valuable context sits in PDFs, tickets, policies, chats and
                    spreadsheets. Teams waste hours searching for answers that
                    already exist.
                  </p>
                </div>
              </div>

              <div className="opportunity-item">
                <div className="opportunity-index">02</div>
                <div className="opportunity-content">
                  <h3>Repetitive tasks consume high-value time.</h3>
                  <p>
                    Reviewing contracts, routing support, summarizing reports
                    and drafting responses can be reliably accelerated with
                    well-scoped AI.
                  </p>
                </div>
              </div>

              <div className="opportunity-item">
                <div className="opportunity-index">03</div>
                <div className="opportunity-content">
                  <h3>Search is broken across internal systems.</h3>
                  <p>
                    Keyword search misses meaning. RAG gives employees and
                    customers accurate answers grounded directly in approved
                    business sources.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Core LLM Development Services (Page 3) ── */}
        <section className="section-pad section-white" id="services">
          <div className="section-wrap">
            <div className="section-header-center">
              <div className="obrive-badge">
                <img
                  src="/images/rounded-icon.svg"
                  alt="Icon"
                  width="24"
                  height="24"
                />
                <span>WHAT WE BUILD</span>
              </div>
              <h2>LLM solutions designed for your needs.</h2>
              <p>
                From discovery and prototyping to production deployment, we build
                applications that integrate with your data, security requirements
                and tech stack.
              </p>
            </div>

            <div className="services-grid">
              {/* Card 1 */}
              <div className="service-card">
                <div>
                  <div className="service-card-top">
                    <span className="service-num">01</span>
                    <span className="service-pill-tag">CORE CAPABILITY</span>
                  </div>
                  <h3>Custom LLM applications</h3>
                  <p>
                    Purpose-built web and mobile applications using hosted or
                    open-source models tailored to your business logic, user roles
                    and brand experience.
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => handlePreFill("Custom LLM applications")}
                    className="service-link-btn"
                  >
                    Discuss this capability →
                  </button>
                </div>
              </div>

              {/* Card 2 */}
              <div className="service-card">
                <div>
                  <div className="service-card-top">
                    <span className="service-num">02</span>
                    <span className="service-pill-tag">DATA GROUNDING</span>
                  </div>
                  <h3>RAG & enterprise knowledge AI</h3>
                  <p>
                    Connect language models to internal files, wikis, tickets,
                    databases and APIs so answers are factual, sourced and
                    permission-aware.
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      handlePreFill("RAG & enterprise knowledge AI")
                    }
                    className="service-link-btn"
                  >
                    Discuss this capability →
                  </button>
                </div>
              </div>

              {/* Card 3 */}
              <div className="service-card">
                <div>
                  <div className="service-card-top">
                    <span className="service-num">03</span>
                    <span className="service-pill-tag">AUTOMATION</span>
                  </div>
                  <h3>AI agents & workflows</h3>
                  <p>
                    Task-oriented agents that perform multi-step operations: triage
                    requests, retrieve records, draft documents, validate data
                    and trigger backend actions.
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => handlePreFill("AI agents & workflows")}
                    className="service-link-btn"
                  >
                    Discuss this capability →
                  </button>
                </div>
              </div>

              {/* Card 4 */}
              <div className="service-card">
                <div>
                  <div className="service-card-top">
                    <span className="service-num">04</span>
                    <span className="service-pill-tag">EXTRACTION</span>
                  </div>
                  <h3>Document intelligence & AI search</h3>
                  <p>
                    Extract structured data from unstructured contracts, invoices,
                    resumes and reports with high consistency and confidence
                    scoring.
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      handlePreFill("Document intelligence & AI search")
                    }
                    className="service-link-btn"
                  >
                    Discuss this capability →
                  </button>
                </div>
              </div>

              {/* Card 5 */}
              <div className="service-card">
                <div>
                  <div className="service-card-top">
                    <span className="service-num">05</span>
                    <span className="service-pill-tag">MLOPS & INTEGRATION</span>
                  </div>
                  <h3>LLM integration & deployment</h3>
                  <p>
                    Embed LLM capabilities into existing products, CRM platforms,
                    ERP systems or internal portals with monitoring, evaluation
                    and latency control.
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      handlePreFill("LLM integration & deployment")
                    }
                    className="service-link-btn"
                  >
                    Discuss this capability →
                  </button>
                </div>
              </div>

              {/* Card 6 (Action Callout Card) */}
              <div className="service-card service-scope-card">
                <div>
                  <div className="service-card-top">
                    <span className="service-pill-tag">
                      NOT SURE WHERE TO START?
                    </span>
                  </div>
                  <h3>Let's scope the right AI solution.</h3>
                  <p>
                    We'll help frame the use case, technical options and a
                    sensible first milestone.
                  </p>
                </div>
                <div>
                  <a href="#contact" className="btn btn-accent">
                    <span className="btn__icon --1">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 21 22"
                        fill="none"
                      >
                        <path
                          d="M20.2748 11.9173V10.084H19.3581V9.16732H18.4414V8.25065H17.5248V7.33399H16.6081V6.41732H15.6914V5.50065H14.7748V4.58398H13.8581V3.66732H12.9414V2.75065H12.0248V1.83398H11.1081V0.917318H10.1914V1.83398H9.27478V2.75065H8.35811V3.66732H9.27478V4.58398H10.1914V5.50065H11.1081V6.41732H12.0248L12.0248 7.33399H12.9414V8.25065H13.8581V9.16732H0.108114V12.834H13.8581V13.7507H12.9414V14.6673H12.0248V15.584H11.1081V16.5007H10.1914V17.4173H9.27478V18.334H8.35811V19.2507H9.27478V20.1673H10.1914V21.084H11.1081V20.1673H12.0248V19.2507H12.9414V18.334H13.8581V17.4173H14.7748V16.5007H15.6914V15.584H16.6081V14.6673H17.5248V13.7507H18.4414V12.834H19.3581V11.9173H20.2748Z"
                          fill="#074139"
                        />
                      </svg>
                    </span>
                    <span className="btn__label">Talk to our team</span>
                    <span className="btn__icon --2">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 21 22"
                        fill="none"
                      >
                        <path
                          d="M20.2748 11.9173V10.084H19.3581V9.16732H18.4414V8.25065H17.5248V7.33399H16.6081V6.41732H15.6914V5.50065H14.7748V4.58398H13.8581V3.66732H12.9414V2.75065H12.0248V1.83398H11.1081V0.917318H10.1914V1.83398H9.27478V2.75065H8.35811V3.66732H9.27478V4.58398H10.1914V5.50065H11.1081V6.41732H12.0248L12.0248 7.33399H12.9414V8.25065H13.8581V9.16732H0.108114V12.834H13.8581V13.7507H12.9414V14.6673H12.0248V15.584H11.1081V16.5007H10.1914V17.4173H9.27478V18.334H8.35811V19.2507H9.27478V20.1673H10.1914V21.084H11.1081V20.1673H12.0248V19.2507H12.9414V18.334H13.8581V17.4173H14.7748V16.5007H15.6914V15.584H16.6081V14.6673H17.5248V13.7507H18.4414V12.834H19.3581V11.9173H20.2748Z"
                          fill="#074139"
                        />
                      </svg>
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Industries Section (Page 4) ── */}
        <section className="section-pad section-white" id="industries">
          <div className="section-wrap">
            <div className="section-header-center">
              <div className="obrive-badge">
                <img
                  src="/images/rounded-icon.svg"
                  alt="Icon"
                  width="24"
                  height="24"
                />
                <span>BUILT AROUND YOUR CONTEXT</span>
              </div>
              <h2>Useful across industries.</h2>
            </div>

            <div className="industries-wrap">
              <div className="industry-pill">SaaS & technology</div>
              <div className="industry-pill">Real estate</div>
              <div className="industry-pill">Retail & e-commerce</div>
              <div className="industry-pill">Engineering</div>
              <div className="industry-pill">Financial operations</div>
              <div className="industry-pill">Healthcare administration</div>
            </div>
          </div>
        </section>

        {/* ── How We Work (5-Step Process) (Page 4-5) ── */}
        <section className="section-pad section-white" id="process">
          <div className="section-wrap">
            <div className="section-header-center">
              <div className="obrive-badge">
                <img
                  src="/images/rounded-icon.svg"
                  alt="Icon"
                  width="24"
                  height="24"
                />
                <span>HOW WE WORK</span>
              </div>
              <h2>From use case to deployment.</h2>
              <p>
                Start with a clear problem and validate the solution before
                scaling the investment.
              </p>
            </div>

            <div className="process-grid">
              <div className="process-step">
                <div className="process-num">01</div>
                <h3>Discover</h3>
                <p>
                  Define business outcomes, users, data readiness and
                  constraints.
                </p>
              </div>

              <div className="process-step">
                <div className="process-num">02</div>
                <h3>Design</h3>
                <p>Select models, retrieval patterns, integrations and controls.</p>
              </div>

              <div className="process-step">
                <div className="process-num">03</div>
                <h3>Prototype</h3>
                <p>Test a focused proof of concept against representative tasks.</p>
              </div>

              <div className="process-step">
                <div className="process-num">04</div>
                <h3>Build & evaluate</h3>
                <p>
                  Develop the solution and assess quality, security, latency and
                  cost.
                </p>
              </div>

              <div className="process-step">
                <div className="process-num">05</div>
                <h3>Deploy & improve</h3>
                <p>
                  Launch the agreed scope, monitor results and optimize over time.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── The Obrive Approach (Page 5) ── */}
        <section className="section-pad section-white" id="approach">
          <div className="section-wrap approach-layout">
            <div className="approach-left">
              <div className="obrive-badge">
                <img
                  src="/images/rounded-icon.svg"
                  alt="Icon"
                  width="24"
                  height="24"
                />
                <span>THE OBRIVE APPROACH</span>
              </div>
              <h2>Engineering AI for practical results.</h2>
              <p>
                Technology should serve a defined purpose. We focus on practical
                architecture choices, integration and evaluation—not AI for its own
                sake.
              </p>
              <a href="#contact" className="btn btn-primary">
                <span className="btn__icon --1">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 21 22"
                    fill="none"
                  >
                    <path
                      d="M20.2748 11.9173V10.084H19.3581V9.16732H18.4414V8.25065H17.5248V7.33399H16.6081V6.41732H15.6914V5.50065H14.7748V4.58398H13.8581V3.66732H12.9414V2.75065H12.0248V1.83398H11.1081V0.917318H10.1914V1.83398H9.27478V2.75065H8.35811V3.66732H9.27478V4.58398H10.1914V5.50065H11.1081V6.41732H12.0248L12.0248 7.33399H12.9414V8.25065H13.8581V9.16732H0.108114V12.834H13.8581V13.7507H12.9414V14.6673H12.0248V15.584H11.1081V16.5007H10.1914V17.4173H9.27478V18.334H8.35811V19.2507H9.27478V20.1673H10.1914V21.084H11.1081V20.1673H12.0248V19.2507H12.9414V18.334H13.8581V17.4173H14.7748V16.5007H15.6914V15.584H16.6081V14.6673H17.5248V13.7507H18.4414V12.834H19.3581V11.9173H20.2748Z"
                      fill="#CAEDE5"
                    />
                  </svg>
                </span>
                <span className="btn__label">Plan your AI project</span>
                <span className="btn__icon --2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 21 22"
                    fill="none"
                  >
                    <path
                      d="M20.2748 11.9173V10.084H19.3581V9.16732H18.4414V8.25065H17.5248V7.33399H16.6081V6.41732H15.6914V5.50065H14.7748V4.58398H13.8581V3.66732H12.9414V2.75065H12.0248V1.83398H11.1081V0.917318H10.1914V1.83398H9.27478V2.75065H8.35811V3.66732H9.27478V4.58398H10.1914V5.50065H11.1081V6.41732H12.0248L12.0248 7.33399H12.9414V8.25065H13.8581V9.16732H0.108114V12.834H13.8581V13.7507H12.9414V14.6673H12.0248V15.584H11.1081V16.5007H10.1914V17.4173H9.27478V18.334H8.35811V19.2507H9.27478V20.1673H10.1914V21.084H11.1081V20.1673H12.0248V19.2507H12.9414V18.334H13.8581V17.4173H14.7748V16.5007H15.6914V15.584H16.6081V14.6673H17.5248V13.7507H18.4414V12.834H19.3581V11.9173H20.2748Z"
                      fill="#CAEDE5"
                    />
                  </svg>
                </span>
              </a>
            </div>

            <div className="approach-list">
              <div className="approach-item">
                <div className="approach-index">01</div>
                <div className="approach-item-content">
                  <h3>Business-first scoping</h3>
                  <p>
                    Clear goals, users and success criteria before implementation.
                  </p>
                </div>
              </div>

              <div className="approach-item">
                <div className="approach-index">02</div>
                <div className="approach-item-content">
                  <h3>Integration-minded engineering</h3>
                  <p>
                    Consider how AI fits your existing products, data and
                    workflows.
                  </p>
                </div>
              </div>

              <div className="approach-item">
                <div className="approach-index">03</div>
                <div className="approach-item-content">
                  <h3>Evaluation and control</h3>
                  <p>
                    Plan for permissions, answer quality, reliability and human
                    review where needed.
                  </p>
                </div>
              </div>

              <div className="approach-item">
                <div className="approach-index">04</div>
                <div className="approach-item-content">
                  <h3>Practical deployment choices</h3>
                  <p>
                    Compare hosted and open-source options against your
                    requirements.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Flexible Engagement (Page 6) ── */}
        <section className="section-pad section-white" id="engagement">
          <div className="section-wrap">
            <div className="section-header-center">
              <div className="obrive-badge">
                <img
                  src="/images/rounded-icon.svg"
                  alt="Icon"
                  width="24"
                  height="24"
                />
                <span>FLEXIBLE ENGAGEMENT</span>
              </div>
              <h2>Start with the right scope.</h2>
              <p>
                Engagements are tailored to complexity, data readiness and
                integration needs. Request a proposal for your use case.
              </p>
            </div>

            <div className="engagement-grid">
              {/* Engagement Card 1 */}
              <div className="engagement-card">
                <div>
                  <div className="engagement-eyebrow">EXPLORE</div>
                  <h3>Discovery & feasibility</h3>
                  <p>
                    Assess the use case, data, architecture options, risks and
                    roadmap.
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => handlePreFill("Discovery & feasibility")}
                    className="btn btn-outline w-full"
                  >
                    Request discovery proposal ↗
                  </button>
                </div>
              </div>

              {/* Engagement Card 2 (Recommended) */}
              <div className="engagement-card engagement-card-highlight">
                <div>
                  <div className="engagement-eyebrow">VALIDATE</div>
                  <h3>Proof of concept</h3>
                  <p>
                    Test feasibility, answer quality, integrations and expected
                    operating costs.
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => handlePreFill("Proof of concept")}
                    className="btn btn-primary w-full"
                  >
                    <span className="btn__icon --1">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 21 22"
                        fill="none"
                      >
                        <path
                          d="M20.2748 11.9173V10.084H19.3581V9.16732H18.4414V8.25065H17.5248V7.33399H16.6081V6.41732H15.6914V5.50065H14.7748V4.58398H13.8581V3.66732H12.9414V2.75065H12.0248V1.83398H11.1081V0.917318H10.1914V1.83398H9.27478V2.75065H8.35811V3.66732H9.27478V4.58398H10.1914V5.50065H11.1081V6.41732H12.0248L12.0248 7.33399H12.9414V8.25065H13.8581V9.16732H0.108114V12.834H13.8581V13.7507H12.9414V14.6673H12.0248V15.584H11.1081V16.5007H10.1914V17.4173H9.27478V18.334H8.35811V19.2507H9.27478V20.1673H10.1914V21.084H11.1081V20.1673H12.0248V19.2507H12.9414V18.334H13.8581V17.4173H14.7748V16.5007H15.6914V15.584H16.6081V14.6673H17.5248V13.7507H18.4414V12.834H19.3581V11.9173H20.2748Z"
                          fill="#CAEDE5"
                        />
                      </svg>
                    </span>
                    <span className="btn__label">Scope my AI prototype</span>
                    <span className="btn__icon --2">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 21 22"
                        fill="none"
                      >
                        <path
                          d="M20.2748 11.9173V10.084H19.3581V9.16732H18.4414V8.25065H17.5248V7.33399H16.6081V6.41732H15.6914V5.50065H14.7748V4.58398H13.8581V3.66732H12.9414V2.75065H12.0248V1.83398H11.1081V0.917318H10.1914V1.83398H9.27478V2.75065H8.35811V3.66732H9.27478V4.58398H10.1914V5.50065H11.1081V6.41732H12.0248L12.0248 7.33399H12.9414V8.25065H13.8581V9.16732H0.108114V12.834H13.8581V13.7507H12.9414V14.6673H12.0248V15.584H11.1081V16.5007H10.1914V17.4173H9.27478V18.334H8.35811V19.2507H9.27478V20.1673H10.1914V21.084H11.1081V20.1673H12.0248V19.2507H12.9414V18.334H13.8581V17.4173H14.7748V16.5007H15.6914V15.584H16.6081V14.6673H17.5248V13.7507H18.4414V12.834H19.3581V11.9173H20.2748Z"
                          fill="#CAEDE5"
                        />
                      </svg>
                    </span>
                  </button>
                </div>
              </div>

              {/* Engagement Card 3 */}
              <div className="engagement-card">
                <div>
                  <div className="engagement-eyebrow">IMPLEMENT</div>
                  <h3>Custom development</h3>
                  <p>
                    Build and deploy a tailored LLM application or integrated AI
                    workflow.
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => handlePreFill("Custom development")}
                    className="btn btn-outline w-full"
                  >
                    Get a custom quote ↗
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Lead Capture Form Section (Page 6-7) ── */}
        <section className="section-pad section-white" id="contact">
          <div className="section-wrap contact-layout">
            <div className="contact-left">
              <div className="obrive-badge">
                <img
                  src="/images/rounded-icon.svg"
                  alt="Icon"
                  width="24"
                  height="24"
                />
                <span>LET'S BUILD SOMETHING USEFUL</span>
              </div>
              <h2>Tell us what you want AI to do.</h2>
              <p>
                Share a few details about your project. The Obrive team can review
                the requirements and discuss an appropriate next step.
              </p>
              <ul className="trust-checks">
                <li>
                  <span className="check-icon">✓</span>
                  <span>Project-focused conversation</span>
                </li>
                <li>
                  <span className="check-icon">✓</span>
                  <span>Scope based on your actual requirements</span>
                </li>
                <li>
                  <span className="check-icon">✓</span>
                  <span>India and international enquiries welcome</span>
                </li>
              </ul>
            </div>

            <div className="contact-form-card">
              <h3>Discuss your AI project</h3>
              <p className="form-note">Fields marked * are required.</p>

              {submitSuccess ? (
                <div
                  style={{
                    padding: "32px 24px",
                    background: "rgba(181, 239, 226, 0.35)",
                    border: "1px solid #0b7c73",
                    borderRadius: "16px",
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "50%",
                      background: "#074139",
                      color: "#CAEDE5",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      margin: "0 auto 16px",
                      fontSize: "22px",
                      fontWeight: "bold",
                    }}
                  >
                    ✓
                  </div>
                  <h4
                    style={{
                      fontFamily: "microgrammaBold, sans-serif",
                      fontSize: "18px",
                      color: "#074139",
                      marginBottom: "8px",
                    }}
                  >
                    Thank you! Enquiry received.
                  </h4>
                  <p
                    style={{
                      fontSize: "14px",
                      color: "#074139",
                      lineHeight: "1.6",
                    }}
                  >
                    Our team will review your project requirements and get back
                    to you within 24 hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitSuccess(false)}
                    className="btn btn-outline"
                    style={{ marginTop: "20px" }}
                  >
                    Submit another enquiry
                  </button>
                </div>
              ) : (
                <form id="leadForm" onSubmit={handleFormSubmit} className="form-grid">
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="fullName">Full name *</label>
                      <input
                        type="text"
                        id="fullName"
                        name="name"
                        className="form-input"
                        placeholder="Your name"
                        required
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="workEmail">Work email *</label>
                      <input
                        type="email"
                        id="workEmail"
                        name="email"
                        className="form-input"
                        placeholder="you@company.com"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="companyName">Company *</label>
                      <input
                        type="text"
                        id="companyName"
                        name="company"
                        className="form-input"
                        placeholder="Company name"
                        required
                        value={formData.company}
                        onChange={(e) =>
                          setFormData({ ...formData, company: e.target.value })
                        }
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="countryRegion">Country / region</label>
                      <select
                        id="countryRegion"
                        name="country"
                        className="form-select"
                        value={formData.country}
                        onChange={(e) =>
                          setFormData({ ...formData, country: e.target.value })
                        }
                      >
                        <option value="India">India</option>
                        <option value="United States">United States</option>
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="Canada">Canada</option>
                        <option value="Australia">Australia</option>
                        <option value="Germany">Germany</option>
                        <option value="Singapore">Singapore</option>
                        <option value="United Arab Emirates">
                          United Arab Emirates
                        </option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="serviceSelect">
                      What are you looking to build? *
                    </label>
                    <select
                      id="serviceSelect"
                      name="service"
                      className="form-select"
                      required
                      value={formData.service}
                      onChange={(e) =>
                        setFormData({ ...formData, service: e.target.value })
                      }
                    >
                      <option value="" disabled>
                        Select a service
                      </option>
                      <option value="Custom LLM applications">
                        Custom LLM applications
                      </option>
                      <option value="RAG & enterprise knowledge AI">
                        RAG & enterprise knowledge AI
                      </option>
                      <option value="AI agents & workflows">
                        AI agents & workflows
                      </option>
                      <option value="Document intelligence & AI search">
                        Document intelligence & AI search
                      </option>
                      <option value="LLM integration & deployment">
                        LLM integration & deployment
                      </option>
                      <option value="Discovery & feasibility">
                        Discovery & feasibility
                      </option>
                      <option value="Proof of concept">Proof of concept</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="budgetSelect">
                      Estimated budget (INR / ₹)
                    </label>
                    <select
                      id="budgetSelect"
                      name="budget"
                      className="form-select"
                      value={formData.budget}
                      onChange={(e) =>
                        setFormData({ ...formData, budget: e.target.value })
                      }
                    >
                      <option value="Not sure yet">Not sure yet</option>
                      <option value="Under ₹5 Lakhs">Under ₹5 Lakhs</option>
                      <option value="₹5 Lakhs - ₹15 Lakhs">
                        ₹5 Lakhs - ₹15 Lakhs
                      </option>
                      <option value="₹15 Lakhs - ₹30 Lakhs">
                        ₹15 Lakhs - ₹30 Lakhs
                      </option>
                      <option value="₹30 Lakhs - ₹50 Lakhs">
                        ₹30 Lakhs - ₹50 Lakhs
                      </option>
                      <option value="₹50 Lakhs+">₹50 Lakhs+</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="projectBrief">Project brief</label>
                    <textarea
                      id="projectBrief"
                      name="brief"
                      className="form-textarea"
                      placeholder="What business problem should the solution solve? Any data sources, integrations or target timeline?"
                      value={formData.brief}
                      onChange={(e) =>
                        setFormData({ ...formData, brief: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-checkbox">
                    <input
                      type="checkbox"
                      id="agreePrivacy"
                      required
                      checked={formData.agreePrivacy}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          agreePrivacy: e.target.checked,
                        })
                      }
                    />
                    <label htmlFor="agreePrivacy">
                      I agree that Obrive may use these details to respond to my
                      enquiry. Please see the website privacy policy for information
                      about data handling.
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary w-full"
                    disabled={isSubmitting}
                  >
                    <span className="btn__icon --1">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 21 22"
                        fill="none"
                      >
                        <path
                          d="M20.2748 11.9173V10.084H19.3581V9.16732H18.4414V8.25065H17.5248V7.33399H16.6081V6.41732H15.6914V5.50065H14.7748V4.58398H13.8581V3.66732H12.9414V2.75065H12.0248V1.83398H11.1081V0.917318H10.1914V1.83398H9.27478V2.75065H8.35811V3.66732H9.27478V4.58398H10.1914V5.50065H11.1081V6.41732H12.0248L12.0248 7.33399H12.9414V8.25065H13.8581V9.16732H0.108114V12.834H13.8581V13.7507H12.9414V14.6673H12.0248V15.584H11.1081V16.5007H10.1914V17.4173H9.27478V18.334H8.35811V19.2507H9.27478V20.1673H10.1914V21.084H11.1081V20.1673H12.0248V19.2507H12.9414V18.334H13.8581V17.4173H14.7748V16.5007H15.6914V15.584H16.6081V14.6673H17.5248V13.7507H18.4414V12.834H19.3581V11.9173H20.2748Z"
                          fill="#CAEDE5"
                        />
                      </svg>
                    </span>
                    <span className="btn__label">
                      {isSubmitting
                        ? "Submitting enquiry…"
                        : "Send project enquiry"}
                    </span>
                    <span className="btn__icon --2">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 21 22"
                        fill="none"
                      >
                        <path
                          d="M20.2748 11.9173V10.084H19.3581V9.16732H18.4414V8.25065H17.5248V7.33399H16.6081V6.41732H15.6914V5.50065H14.7748V4.58398H13.8581V3.66732H12.9414V2.75065H12.0248V1.83398H11.1081V0.917318H10.1914V1.83398H9.27478V2.75065H8.35811V3.66732H9.27478V4.58398H10.1914V5.50065H11.1081V6.41732H12.0248L12.0248 7.33399H12.9414V8.25065H13.8581V9.16732H0.108114V12.834H13.8581V13.7507H12.9414V14.6673H12.0248V15.584H11.1081V16.5007H10.1914V17.4173H9.27478V18.334H8.35811V19.2507H9.27478V20.1673H10.1914V21.084H11.1081V20.1673H12.0248V19.2507H12.9414V18.334H13.8581V17.4173H14.7748V16.5007H15.6914V15.584H16.6081V14.6673H17.5248V13.7507H18.4414V12.834H19.3581V11.9173H20.2748Z"
                          fill="#CAEDE5"
                        />
                      </svg>
                    </span>
                  </button>
                  <p className="privacy-notice">
                    Please do not include confidential, sensitive or regulated
                    personal data in this form.
                  </p>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* ── FAQ Section (Page 7-8) ── */}
        <section className="section-pad section-white" id="faq">
          <div className="section-wrap">
            <div className="section-header-center">
              <div className="obrive-badge">
                <img
                  src="/images/rounded-icon.svg"
                  alt="Icon"
                  width="24"
                  height="24"
                />
                <span>QUESTIONS, ANSWERED</span>
              </div>
              <h2>Before you start.</h2>
            </div>

            <div className="faq-wrap">
              {[
                {
                  q: "What is LLM development?",
                  a: "LLM development is the process of building software applications that utilize Large Language Models for understanding, generating, and reasoning with language, code, or multimodal data suited to business workflows.",
                },
                {
                  q: "Can you connect an AI assistant to our documents?",
                  a: "Yes. Using Retrieval-Augmented Generation (RAG), we index your enterprise files, databases, knowledge wikis, and CRM data so the model provides accurate answers with citations back to approved source documents.",
                },
                {
                  q: "Do we need to train our own model?",
                  a: "Not necessarily. Many solutions use existing hosted or open-source models. Fine-tuning or custom training should be considered only when requirements and evaluation justify the extra complexity.",
                },
                {
                  q: "Can you integrate AI into existing software?",
                  a: "Projects can include API integration, authentication, retrieval, user interfaces and connections to existing business systems, depending on the agreed scope.",
                },
                {
                  q: "How much does an LLM project cost?",
                  a: "Pricing depends on the use case, integrations, data volume, security requirements, model usage and deployment complexity. We recommend scoping the requirements before quoting.",
                },
                {
                  q: "Can you work with international companies?",
                  a: "International enquiries are welcome. Delivery arrangements, contracts, data residency, privacy and regulatory requirements should be agreed for each project.",
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className={`faq-item ${openFaqIndex === idx ? "active" : ""}`}
                >
                  <div className="faq-question" onClick={() => toggleFaq(idx)}>
                    <span>{item.q}</span>
                    <span className="faq-toggle-icon">
                      {openFaqIndex === idx ? "−" : "+"}
                    </span>
                  </div>
                  {openFaqIndex === idx && (
                    <div className="faq-answer">
                      <p>{item.a}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
