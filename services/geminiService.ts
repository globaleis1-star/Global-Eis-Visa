
import { GoogleGenAI } from "@google/genai";
import { VisaRequestParams, VisaInfoResponse, GroundingChunk } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const getVisaRequirements = async (params: VisaRequestParams): Promise<VisaInfoResponse> => {
  try {
    const model = 'gemini-2.5-flash';
    
    // Get current date for context
    const today = new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });

    const prompt = `
      **ROLE**: ACT AS A SENIOR VISA COMPLIANCE OFFICER FOR A PROFESSIONAL VISA AGENCY.
      **TASK**: Generate a rigorous, 100% FACT-CHECKED visa requirement report.
      **AUDIENCE**: Professional Visa Agents (Require precise, actionable data, not general advice).
      
      **CONTEXT**:
      - Applicant Nationality: "${params.origin.nameEn} (${params.origin.nameAr})"
      - Destination: "${params.destination.nameEn} (${params.destination.nameAr})"
      - Purpose: Tourism/Short Stay
      - Date: ${today}

      **STRICT INSTRUCTIONS**:
      1. **SOURCE TRUTH**: Prioritize official government websites (MFA, Embassies) and official service providers (VFS, TLS, BLS).
      2. **NO HALLUCINATIONS**: If a specific detail (like exact fee) is ambiguous, state "Requires verification with embassy" instead of guessing.
      3. **CURRENCY ACCURACY**: State fees in LOCAL currency of the embassy + USD/EUR equivalent.

      **REQUIRED OUTPUT FORMAT (MARKDOWN ARABIC):**

      # 🏛️ تقرير استحقاق التأشيرة (للاستخدام المهني)

      ## 1. حالة التأشيرة ونوعها
      *   **الحالة**: (مطلوبة / عند الوصول / إعفاء / تصريح إلكتروني)
      *   **نوع التأشيرة الدقيق**: (مثلاً: Schengen Type C, B1/B2, ETA)
      *   **صلاحية الإقامة المسموحة**: (مثلاً: 90 يوم خلال 180 يوم)
      *   **جهة التقديم**: (اسم المكتب الوسيط بدقة: VFS, TLS, BLS, Almaviva أو السفارة مباشرة).

      ## 2. 💰 هيكل الرسوم التفصيلي (هام للشركة)
      *   **رسوم القنصلية (Consular Fee)**: [المبلغ بدقة]
      *   **رسوم المكتب الوسيط (Service Fee)**: [المبلغ بدقة إن وجد]
      *   **رسوم إضافية**: (تأمين، شحن، صور، رسوم منصة إلكترونية).
      *   *ملاحظة: هل الرسوم تدفع نقداً أم بطاقة؟*

      ## 3. 📂 قائمة المستندات (تدقيق الامتثال)
      *   **جواز السفر**: الصلاحية المطلوبة بالظبط (3 شهور بعد العودة أم 6 شهور؟) + عدد الصفحات الفارغة.
      *   **الصور الشخصية**: المقاس الدقيق (3.5x4.5 أم 5x5؟) + لون الخلفية + نسبة الوجه (Zoom).
      *   **الملاءة المالية (Bank Statement)**:
          *   المدة المطلوبة: (3 أشهر أم 6 أشهر؟)
          *   الحد الأدنى للرصيد (Minimum Balance): رقم تقريبي مطلوب لتغطية الرحلة.
          *   هل يقبل كشف مطبوع من التطبيق أم يحتاج ختم بنكي "Wet Stamp"؟
      *   **التعريف بالعمل (HR Letter)**: هل يجب تصديقه من الغرفة التجارية؟ (لدول مثل السعودية).
      *   **حجوزات**: هل يقبل حجز مبدئي (Dummy Booking) أم مؤكد مدفوع؟

      ## 4. ⏳ الجداول الزمنية (SLA)
      *   **وقت المعالجة الرسمي**: (من 15 إلى 45 يوم عمل مثلاً).
      *   **وضع المواعيد الحالي**: ابحث عن "Current appointment wait times for ${params.destination.nameEn} in ${params.origin.nameEn}". هل المواعيد متاحة قريباً أم مغلقة؟

      ## 5. 🚨 نقاط الرفض الحرجة (Red Flags)
      *   اذكر الأخطاء الشائعة التي تسبب رفض الملف لهذه الجنسية تحديداً.
      *   أي شروط خاصة (مثل: عدم وجود تأشيرات سابقة، سن معين، الخ).

      ## 6. 🔗 الروابط الرسمية (للموظف)
      *   رابط حجز الموعد المباشر.
      *   رابط نموذج الطلب (Application Form).

      ## 7. 🗣️ نصائح مقابلة السفارة (Interview Tips)
      *   **التحضير للمقابلة**: نصائح عامة للمظهر وترتيب الملف.
      *   **أسئلة متوقعة**: (أمثلة: لماذا اخترت هذه الوجهة؟، كيف تغطي تكاليفك؟، هل ستعود لبلدك؟).
      *   **السلوك**: كيفية الإجابة بثقة واختصار.

      **STYLE**: Professional, Concise, Bullet points. No fluff.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const markdown = response.text || "عذراً، لم أتمكن من العثور على المعلومات المطلوبة بدقة. يرجى مراجعة السفارة مباشرة.";
    
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[] | undefined;
    
    const sources = groundingChunks
      ?.filter(chunk => chunk.web?.uri && chunk.web?.title)
      .map(chunk => ({
        title: chunk.web!.title,
        url: chunk.web!.uri
      })) || [];

    const uniqueSources = Array.from(new Map(sources.map(item => [item.url, item])).values());

    const result: VisaInfoResponse = {
      markdown,
      sources: uniqueSources,
      generatedAt: new Date().toISOString()
    };

    return result;

  } catch (error: any) {
    console.error("Error fetching visa info:", error);
    
    let errorMessage = "حدث خطأ أثناء استرجاع البيانات.";

    if (error.message) {
      if (error.message.includes('429')) errorMessage = "تجاوز الحد المسموح للطلبات.";
      else if (error.message.includes('API key')) errorMessage = "خطأ في مفتاح API.";
      else if (error.message.includes('network')) errorMessage = "خطأ في الاتصال بالإنترنت.";
    }

    throw new Error(errorMessage);
  }
};
