-- Add category column for refresher vs required courses
ALTER TABLE training_courses 
ADD COLUMN IF NOT EXISTS is_refresher BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS disclaimer_text TEXT;

-- Update existing courses as refreshers with disclaimer
UPDATE training_courses 
SET is_refresher = true,
    disclaimer_text = 'This is a refresher course and does NOT count toward your required DODD training hours. It is designed to help you prepare for or reinforce your official certifications.';

-- Add new refresher courses for Annual Training Requirements
INSERT INTO training_courses (id, title, description, category, difficulty_level, estimated_minutes, points_value, sort_order, is_published, is_refresher, disclaimer_text)
VALUES 
('44444444-dddd-4ddd-dddd-444444444444', 'MUI/UI Reporting Refresher', 'Reinforce your understanding of Major Unusual Incident reporting requirements, timelines, and investigation protocols per 2025 rule updates.', 'compliance', 'intermediate', 60, 150, 4, true, true, 'This is a refresher course and does NOT count toward your required DODD training hours.'),
('55555555-eeee-4eee-eeee-555555555555', 'Abuse, Neglect & Exploitation Prevention', 'Review recognition signs, prevention strategies, and mandatory reporting obligations for abuse, neglect, and exploitation.', 'safety', 'intermediate', 75, 175, 5, true, true, 'This is a refresher course and does NOT count toward your required DODD training hours.'),
('66666666-ffff-4fff-ffff-666666666666', 'Health & Safety Essentials', 'Refresh your knowledge of emergency procedures, safety protocols, and health monitoring requirements.', 'safety', 'beginner', 45, 100, 6, true, true, 'This is a refresher course and does NOT count toward your required DODD training hours.'),
('77777777-aaaa-4aaa-aaaa-777777777777', 'HIPAA & Confidentiality Review', 'Reinforce privacy requirements, PHI handling, and confidentiality best practices for DD service providers.', 'compliance', 'beginner', 30, 75, 7, true, true, 'This is a refresher course and does NOT count toward your required DODD training hours.'),
('88888888-bbbb-4bbb-bbbb-888888888888', 'Empathy Initiative', 'Complete the DODD Empathy Initiative training to enhance person-centered service delivery and qualify for rate add-ons.', 'empathy', 'intermediate', 90, 200, 8, true, true, 'Optional initiative that may qualify for rate add-ons. Does NOT replace required annual trainings.'),
('99999999-cccc-4ccc-cccc-999999999999', 'Technology First Principles', 'Learn how to incorporate technology solutions to enhance independence and quality of life for individuals served.', 'technology', 'intermediate', 60, 150, 9, true, true, 'Optional initiative that supports person-centered technology integration.'),
('aaaaaaaa-dddd-4ddd-dddd-aaaaaaaaaaaa', 'Employment First Strategies', 'Understand competitive integrated employment principles and how to support individuals in achieving their employment goals.', 'employment', 'intermediate', 60, 150, 10, true, true, 'Optional initiative supporting employment outcomes for individuals.')
ON CONFLICT (id) DO UPDATE SET 
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  is_refresher = EXCLUDED.is_refresher,
  disclaimer_text = EXCLUDED.disclaimer_text;

-- Add modules for new courses using gen_random_uuid()
INSERT INTO training_modules (id, course_id, title, description, content, points_value, sort_order)
VALUES
-- MUI/UI Reporting Refresher Modules
(gen_random_uuid(), '44444444-dddd-4ddd-dddd-444444444444', 'MUI Categories Overview', 'Review the major categories of reportable incidents', 'Major Unusual Incidents include abuse, neglect, exploitation, misappropriation, peer-to-peer incidents, death, and other significant events requiring immediate reporting.', 50, 1),
(gen_random_uuid(), '44444444-dddd-4ddd-dddd-444444444444', '2025 Rule Updates', 'Understand the May 2025 MUI rule changes', 'Key changes include updated reporting timelines, new form requirements, and enhanced investigation protocols. Forms are available in the Health and Welfare Toolkit.', 50, 2),
(gen_random_uuid(), '44444444-dddd-4ddd-dddd-444444444444', 'Reporting Timelines', 'Master the critical reporting deadlines', 'Immediate notification within 24 hours, initial report within 3 business days, and final report requirements vary by incident type.', 50, 3),

-- Abuse Prevention Modules
(gen_random_uuid(), '55555555-eeee-4eee-eeee-555555555555', 'Recognizing Warning Signs', 'Identify indicators of abuse, neglect, and exploitation', 'Physical signs, behavioral changes, and environmental indicators that may suggest abuse, neglect, or exploitation require immediate attention and documentation.', 60, 1),
(gen_random_uuid(), '55555555-eeee-4eee-eeee-555555555555', 'Prevention Strategies', 'Implement proactive prevention measures', 'Creating safe environments, building trust, training staff, establishing clear boundaries, and promoting open communication are essential prevention strategies.', 55, 2),
(gen_random_uuid(), '55555555-eeee-4eee-eeee-555555555555', 'Mandatory Reporting', 'Understand your legal reporting obligations', 'As a mandated reporter, you must report suspected abuse within specific timeframes. Failure to report can result in legal consequences and harm to individuals.', 60, 3),

-- Health & Safety Modules
(gen_random_uuid(), '66666666-ffff-4fff-ffff-666666666666', 'Emergency Procedures', 'Review emergency response protocols', 'Know your agency emergency plans for fire, severe weather, medical emergencies, and evacuation procedures. Regular drills ensure preparedness.', 35, 1),
(gen_random_uuid(), '66666666-ffff-4fff-ffff-666666666666', 'Health Monitoring', 'Proper health observation and documentation', 'Regular health checks, medication monitoring, and documenting changes in health status are critical for individual safety and care coordination.', 35, 2),
(gen_random_uuid(), '66666666-ffff-4fff-ffff-666666666666', 'Infection Control', 'Prevent the spread of illness', 'Hand hygiene, PPE use, cleaning protocols, and recognizing symptoms of communicable diseases protect both individuals and staff.', 30, 3),

-- HIPAA Modules
(gen_random_uuid(), '77777777-aaaa-4aaa-aaaa-777777777777', 'PHI Basics', 'Protected Health Information essentials', 'PHI includes any information that can identify an individual and relates to their health, care, or payment. This includes names, addresses, dates, and medical records.', 25, 1),
(gen_random_uuid(), '77777777-aaaa-4aaa-aaaa-777777777777', 'Privacy Practices', 'Maintaining confidentiality in daily work', 'Secure documents, use privacy screens, avoid discussing individuals in public, and only share information on a need-to-know basis.', 25, 2),
(gen_random_uuid(), '77777777-aaaa-4aaa-aaaa-777777777777', 'Breach Prevention', 'Avoiding and responding to privacy breaches', 'Report suspected breaches immediately. Common breaches include lost devices, misdirected emails, and improper document disposal.', 25, 3),

-- Empathy Initiative Modules
(gen_random_uuid(), '88888888-bbbb-4bbb-bbbb-888888888888', 'Understanding Empathy', 'The foundation of person-centered care', 'Empathy means understanding and sharing the feelings of others. It goes beyond sympathy to truly walking in someone elses shoes and seeing the world from their perspective.', 65, 1),
(gen_random_uuid(), '88888888-bbbb-4bbb-bbbb-888888888888', 'Building Connections', 'Developing meaningful relationships', 'Building genuine connections requires active listening, respect, patience, and recognizing each persons unique strengths and preferences.', 65, 2),
(gen_random_uuid(), '88888888-bbbb-4bbb-bbbb-888888888888', 'Empathy in Action', 'Applying empathetic practices daily', 'Practice perspective-taking, validate feelings, respond with compassion, and create environments where individuals feel heard and valued.', 70, 3),

-- Technology First Modules
(gen_random_uuid(), '99999999-cccc-4ccc-cccc-999999999999', 'Technology First Overview', 'Introduction to Ohio Technology First initiative', 'Technology First requires consideration of technology solutions before or alongside traditional supports to maximize independence and community integration.', 50, 1),
(gen_random_uuid(), '99999999-cccc-4ccc-cccc-999999999999', 'Assistive Technology', 'Types of supportive technologies', 'From smart home devices to communication apps, assistive technology can enhance safety, independence, and quality of life for individuals with DD.', 50, 2),
(gen_random_uuid(), '99999999-cccc-4ccc-cccc-999999999999', 'Implementation Strategies', 'Successfully integrating technology', 'Assess individual needs, involve the person in selection, provide training, and monitor outcomes to ensure technology truly enhances their life.', 50, 3),

-- Employment First Modules
(gen_random_uuid(), 'aaaaaaaa-dddd-4ddd-dddd-aaaaaaaaaaaa', 'Employment First Principles', 'Core concepts of competitive integrated employment', 'Employment First presumes that all individuals with disabilities can work in competitive, integrated employment when given appropriate supports.', 50, 1),
(gen_random_uuid(), 'aaaaaaaa-dddd-4ddd-dddd-aaaaaaaaaaaa', 'Job Development', 'Finding and creating employment opportunities', 'Effective job development involves understanding individual strengths, building employer relationships, and customizing positions to match abilities.', 50, 2),
(gen_random_uuid(), 'aaaaaaaa-dddd-4ddd-dddd-aaaaaaaaaaaa', 'Workplace Supports', 'Supporting success on the job', 'Provide initial training, develop natural supports, fade assistance appropriately, and maintain ongoing communication with employers and individuals.', 50, 3);