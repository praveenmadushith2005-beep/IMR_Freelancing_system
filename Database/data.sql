USE ai_freelancing_platform;

INSERT INTO ADMIN
(Admin_ID, Name, Email, Password, Role)
VALUES
(1, 'System Administrator', 'admin1@example.com', 'DEMO_ONLY', 'Super Admin'),
(2, 'Nimal Perera', 'admin2@example.com', 'DEMO_ONLY', 'Admin'),
(3, 'Kasun Silva', 'admin3@example.com', 'DEMO_ONLY', 'Admin'),
(4, 'Amali Fernando', 'admin4@example.com', 'DEMO_ONLY', 'Admin'),
(5, 'Tharindu Jayasinghe', 'admin5@example.com', 'DEMO_ONLY', 'Moderator'),
(6, 'Sanduni Kumari', 'admin6@example.com', 'DEMO_ONLY', 'Moderator'),
(7, 'Daniel Smith', 'admin7@example.com', 'DEMO_ONLY', 'Admin'),
(8, 'Sarah Wilson', 'admin8@example.com', 'DEMO_ONLY', 'Admin'),
(9, 'James Brown', 'admin9@example.com', 'DEMO_ONLY', 'Moderator'),
(10, 'Emma Davis', 'admin10@example.com', 'DEMO_ONLY', 'Admin');


INSERT INTO FREELANCER
(Freelancer_ID, Managed_By_Admin_ID, Full_Name, Email,
Password, Bio, Hourly_Rate, Experience_Years,
Profile_Status, Created_At)
VALUES
(1, 1, 'Kamal Perera', 'kamal@example.com', 'DEMO_ONLY',
'Machine Learning Engineer', 35.00, 5, 'Approved', '2026-09-01'),

(2, 2, 'John Miller', 'john@example.com', 'DEMO_ONLY',
'Deep Learning Specialist', 50.00, 7, 'Approved', '2026-09-02'),

(3, 3, 'Nethmi Silva', 'nethmi@example.com', 'DEMO_ONLY',
'NLP Developer', 30.00, 4, 'Approved', '2026-09-03'),

(4, 4, 'David Lee', 'david@example.com', 'DEMO_ONLY',
'Computer Vision Engineer', 60.00, 8, 'Approved', '2026-09-04'),

(5, 5, 'Amanda Rose', 'amanda@example.com', 'DEMO_ONLY',
'Generative AI Developer', 45.00, 5, 'Approved', '2026-09-05'),

(6, 6, 'Sahan Fernando', 'sahan@example.com', 'DEMO_ONLY',
'Data Analyst', 25.00, 3, 'Approved', '2026-09-06'),

(7, 7, 'Michael Chen', 'michael@example.com', 'DEMO_ONLY',
'Python Developer', 40.00, 6, 'Approved', '2026-09-07'),

(8, 8, 'Anjali Sharma', 'anjali@example.com', 'DEMO_ONLY',
'AI Chatbot Developer', 35.00, 4, 'Approved', '2026-09-08'),

(9, 9, 'Robert Taylor', 'robert@example.com', 'DEMO_ONLY',
'Predictive Analytics Expert', 55.00, 9, 'Approved', '2026-09-09'),

(10, 10, 'Isuru Bandara', 'isuru@example.com', 'DEMO_ONLY',
'Image Recognition Developer', 30.00, 3, 'Approved', '2026-09-10');


INSERT INTO CLIENT
(Client_ID, Managed_By_Admin_ID, Full_Name,
Organization_Name, Email, Password,
Contact_Number, Country, Created_At)
VALUES
(1, 1, 'Andrew Smith', 'TechNova Solutions',
'client1@example.com', 'DEMO_ONLY', '0000000001', 'USA', '2026-09-01'),

(2, 2, 'Peter Johnson', 'Smart Vision Ltd',
'client2@example.com', 'DEMO_ONLY', '0000000002', 'UK', '2026-09-02'),

(3, 3, 'Malith Perera', 'Lanka Digital',
'client3@example.com', 'DEMO_ONLY', '0000000003', 'Sri Lanka', '2026-09-03'),

(4, 4, 'Sophia Lee', 'Vision Analytics',
'client4@example.com', 'DEMO_ONLY', '0000000004', 'Singapore', '2026-09-04'),

(5, 5, 'Olivia Brown', 'Creative AI Studio',
'client5@example.com', 'DEMO_ONLY', '0000000005', 'Australia', '2026-09-05'),

(6, 6, 'Kavindu Silva', 'Data Lanka',
'client6@example.com', 'DEMO_ONLY', '0000000006', 'Sri Lanka', '2026-09-06'),

(7, 7, 'William Jones', 'Automation Hub',
'client7@example.com', 'DEMO_ONLY', '0000000007', 'Canada', '2026-09-07'),

(8, 8, 'Priya Patel', 'Customer AI Solutions',
'client8@example.com', 'DEMO_ONLY', '0000000008', 'India', '2026-09-08'),

(9, 9, 'Thomas Wilson', 'Future Analytics',
'client9@example.com', 'DEMO_ONLY', '0000000009', 'Germany', '2026-09-09'),

(10, 10, 'Dinuka Fernando', 'Digital Vision Lanka',
'client10@example.com', 'DEMO_ONLY', '0000000010', 'Sri Lanka', '2026-09-10');


INSERT INTO AI_SKILL
(Skill_ID, Created_By_Admin_ID, Skill_Name, Category, Description)
VALUES
(1, 1, 'Machine Learning', 'Artificial Intelligence',
'Development of machine learning models'),

(2, 2, 'Deep Learning', 'Artificial Intelligence',
'Neural network development and training'),

(3, 3, 'Natural Language Processing', 'NLP',
'Text and language processing'),

(4, 4, 'Computer Vision', 'Computer Vision',
'Image and video analysis'),

(5, 5, 'Generative AI', 'Artificial Intelligence',
'AI-generated content and applications'),

(6, 6, 'Data Analytics', 'Data Science',
'Data analysis and visualization'),

(7, 7, 'Python Programming', 'Programming',
'Python software development'),

(8, 8, 'Chatbot Development', 'NLP',
'Development of intelligent chatbots'),

(9, 9, 'Predictive Analytics', 'Data Science',
'Forecasting and predictive modeling'),

(10, 10, 'Image Recognition', 'Computer Vision',
'Image classification and recognition');




INSERT INTO AI_SERVICE
(Service_ID, Freelancer_ID, Skill_ID, Service_Title,
Description, Base_Price, Delivery_Days)
VALUES
(1, 1, 1, 'ML Model Development',
'Custom machine learning models', 500.00, 14),

(2, 2, 2, 'Neural Network Development',
'Deep learning model training', 800.00, 21),

(3, 3, 3, 'Text Classification',
'NLP-based text classification', 350.00, 10),

(4, 4, 4, 'Object Detection System',
'Computer vision object detection', 1000.00, 21),

(5, 5, 5, 'Generative AI Application',
'Custom generative AI solutions', 650.00, 14),

(6, 6, 6, 'Business Data Analysis',
'Business reports and dashboards', 400.00, 10),

(7, 7, 7, 'Python Automation',
'Automated business workflows', 450.00, 14),

(8, 8, 8, 'AI Chatbot Development',
'Customer support chatbots', 550.00, 14),

(9, 9, 9, 'Sales Forecasting',
'Predictive sales analytics', 750.00, 21),

(10, 10, 10, 'Image Classification',
'AI image recognition systems', 400.00, 14);



INSERT INTO FREELANCER_SKILL
(Freelancer_ID, Skill_ID, Proficiency_Level)
VALUES
(1, 1, 'Expert'),
(2, 2, 'Expert'),
(3, 3, 'Advanced'),
(4, 4, 'Expert'),
(5, 5, 'Advanced'),
(6, 6, 'Intermediate'),
(7, 7, 'Expert'),
(8, 8, 'Advanced'),
(9, 9, 'Expert'),
(10, 10, 'Advanced'),
(3, 8, 'Intermediate'),
(8, 1, 'Intermediate');



INSERT INTO PROJECT
(Project_ID, Client_ID, Title, Description, Budget,
Deadline, Status, Posted_Date)
VALUES
(1, 1, 'Customer Churn Prediction',
'Predict customers likely to leave',
700.00, '2026-11-01', 'Completed', '2026-10-01'),

(2, 2, 'Deep Learning Classifier',
'Develop a neural network classifier',
1000.00, '2026-11-10', 'Completed', '2026-10-02'),

(3, 3, 'Sentiment Analysis System',
'Analyze customer feedback',
550.00, '2026-11-05', 'Completed', '2026-10-03'),

(4, 4, 'Object Detection Platform',
'Detect objects in video streams',
1500.00, '2026-11-20', 'Completed', '2026-10-04'),

(5, 5, 'AI Content Generator',
'Generate marketing content',
850.00, '2026-11-15', 'Completed', '2026-10-05'),

(6, 6, 'Business Analytics Dashboard',
'Visualize business performance',
600.00, '2026-11-15', 'Completed', '2026-10-06'),

(7, 7, 'Workflow Automation',
'Automate repetitive business tasks',
700.00, '2026-12-20', 'In Progress', '2026-11-10'),

(8, 8, 'Customer Support Chatbot',
'Develop an AI support assistant',
900.00, '2026-12-25', 'In Progress', '2026-11-12'),

(9, 9, 'Sales Forecasting System',
'Predict future sales trends',
1200.00, '2026-12-30', 'In Progress', '2026-11-15'),

(10, 10, 'Product Image Recognition',
'Automatically identify products',
650.00, '2026-12-28', 'Assigned', '2026-12-01'),

(11, 1, 'Fraud Detection System',
'Detect suspicious transactions',
1800.00, '2027-01-30', 'Open', '2026-12-02'),

(12, 3, 'AI Document Assistant',
'Analyze and summarize documents',
1100.00, '2027-01-25', 'Open', '2026-12-03');




INSERT INTO PROJECT_REQUIREMENT
(Project_ID, Skill_ID, Requirement_Details)
VALUES
(1, 1, 'Experience in ML classification models'),
(2, 2, 'Experience with neural networks'),
(3, 3, 'Text processing and sentiment analysis'),
(4, 4, 'Real-time object detection'),
(5, 5, 'Generative AI model integration'),
(6, 6, 'Data visualization and reporting'),
(7, 7, 'Python scripting and automation'),
(8, 8, 'Conversational AI development'),
(9, 9, 'Time series forecasting'),
(10, 10, 'Image classification expertise'),
(11, 1, 'Anomaly detection and classification'),
(12, 3, 'Document processing and summarization');



INSERT INTO PROPOSAL
(Proposal_ID, Project_ID, Freelancer_ID, Cover_Letter,
Bid_Amount, Estimated_Days, Proposal_Status, Submitted_Date)
VALUES
(1, 1, 1, 'I can develop a customer churn prediction model.',
600.00, 14, 'Accepted', '2026-10-02'),

(2, 2, 2, 'I specialize in deep learning classifiers.',
850.00, 21, 'Accepted', '2026-10-03'),

(3, 3, 3, 'I can build an accurate sentiment analysis system.',
450.00, 10, 'Accepted', '2026-10-04'),

(4, 4, 4, 'I have experience in real-time object detection.',
1200.00, 21, 'Accepted', '2026-10-05'),

(5, 5, 5, 'I can develop a custom AI content generator.',
700.00, 14, 'Accepted', '2026-10-06'),

(6, 6, 6, 'I can create an interactive analytics dashboard.',
500.00, 10, 'Accepted', '2026-10-07'),

(7, 7, 7, 'I can automate your business workflows.',
600.00, 14, 'Accepted', '2026-11-11'),

(8, 8, 8, 'I can develop an intelligent support chatbot.',
800.00, 21, 'Accepted', '2026-11-13'),

(9, 9, 9, 'I specialize in sales forecasting solutions.',
1000.00, 21, 'Accepted', '2026-11-16'),

(10, 10, 10, 'I can develop a product recognition model.',
550.00, 14, 'Accepted', '2026-12-02'),

(11, 11, 1, 'I can develop an ML-based fraud detection system.',
1500.00, 30, 'Pending', '2026-12-03'),

(12, 12, 3, 'I can develop an NLP document assistant.',
950.00, 21, 'Pending', '2026-12-04'),

(13, 1, 8, 'I can build a customer prediction solution.',
680.00, 20, 'Rejected', '2026-10-02');


INSERT INTO PROJECT_ASSIGNMENT
(Assignment_ID, Project_ID, Freelancer_ID, Proposal_ID,
Start_Date, End_Date, Assignment_Status)
VALUES
(1, 1, 1, 1, '2026-10-04', '2026-10-18', 'Completed'),
(2, 2, 2, 2, '2026-10-05', '2026-10-26', 'Completed'),
(3, 3, 3, 3, '2026-10-06', '2026-10-16', 'Completed'),
(4, 4, 4, 4, '2026-10-07', '2026-10-28', 'Completed'),
(5, 5, 5, 5, '2026-10-08', '2026-10-22', 'Completed'),
(6, 6, 6, 6, '2026-10-09', '2026-10-19', 'Completed'),
(7, 7, 7, 7, '2026-11-28', NULL, 'In Progress'),
(8, 8, 8, 8, '2026-11-29', NULL, 'In Progress'),
(9, 9, 9, 9, '2026-12-01', NULL, 'In Progress'),
(10, 10, 10, 10, '2026-12-10', NULL, 'Assigned');



INSERT INTO PAYMENT
(Payment_ID, Assignment_ID, Amount, Payment_Method,
Payment_Status, Payment_Date)
VALUES
(1, 1, 300.00, 'Bank Transfer', 'Completed', '2026-10-04'),
(2, 1, 300.00, 'Bank Transfer', 'Completed', '2026-10-19'),
(3, 2, 850.00, 'Credit Card', 'Completed', '2026-10-27'),
(4, 3, 450.00, 'PayPal', 'Completed', '2026-10-17'),
(5, 4, 600.00, 'Bank Transfer', 'Completed', '2026-10-07'),
(6, 4, 600.00, 'Bank Transfer', 'Completed', '2026-10-29'),
(7, 5, 700.00, 'Credit Card', 'Completed', '2026-10-23'),
(8, 6, 500.00, 'Debit Card', 'Completed', '2026-10-20'),
(9, 7, 300.00, 'Bank Transfer', 'Completed', '2026-11-28'),
(10, 8, 400.00, 'PayPal', 'Completed', '2026-11-29'),
(11, 9, 200.00, 'Credit Card', 'Pending', NULL),
(12, 10, 150.00, 'Bank Transfer', 'Pending', NULL);



INSERT INTO REVIEW
(Review_ID, Assignment_ID, Reviewer_Type, Rating,
Comment, Review_Date)
VALUES
(1, 1, 'Client', 5,
'Excellent machine learning solution.', '2026-10-20'),

(2, 1, 'Freelancer', 5,
'Clear requirements and good communication.', '2026-10-20'),

(3, 2, 'Client', 5,
'High-quality deep learning model.', '2026-10-28'),

(4, 2, 'Freelancer', 4,
'Professional client and timely payment.', '2026-10-28'),

(5, 3, 'Client', 4,
'Good sentiment analysis results.', '2026-10-18'),

(6, 3, 'Freelancer', 5,
'Very supportive client.', '2026-10-18'),

(7, 4, 'Client', 5,
'Excellent object detection performance.', '2026-10-30'),

(8, 4, 'Freelancer', 4,
'Good project coordination.', '2026-10-30'),

(9, 5, 'Client', 4,
'Creative and reliable AI application.', '2026-10-24'),

(10, 6, 'Client', 5,
'Useful and well-designed dashboard.', '2026-10-21');



SELECT 'ADMIN' AS Table_Name, COUNT(*) AS Total_Records FROM ADMIN
UNION ALL
SELECT 'FREELANCER', COUNT(*) FROM FREELANCER
UNION ALL
SELECT 'CLIENT', COUNT(*) FROM CLIENT
UNION ALL
SELECT 'AI_SKILL', COUNT(*) FROM AI_SKILL
UNION ALL
SELECT 'AI_SERVICE', COUNT(*) FROM AI_SERVICE
UNION ALL
SELECT 'FREELANCER_SKILL', COUNT(*) FROM FREELANCER_SKILL
UNION ALL
SELECT 'PROJECT', COUNT(*) FROM PROJECT
UNION ALL
SELECT 'PROJECT_REQUIREMENT', COUNT(*) FROM PROJECT_REQUIREMENT
UNION ALL
SELECT 'PROPOSAL', COUNT(*) FROM PROPOSAL
UNION ALL
SELECT 'PROJECT_ASSIGNMENT', COUNT(*) FROM PROJECT_ASSIGNMENT
UNION ALL
SELECT 'PAYMENT', COUNT(*) FROM PAYMENT
UNION ALL
SELECT 'REVIEW', COUNT(*) FROM REVIEW;



SELECT
    p.Project_ID,
    p.Title AS Project_Name,
    c.Organization_Name AS Client,
    f.Full_Name AS Freelancer,
    pr.Bid_Amount,
    pa.Assignment_Status
FROM PROJECT_ASSIGNMENT pa
JOIN PROJECT p
    ON pa.Project_ID = p.Project_ID
JOIN CLIENT c
    ON p.Client_ID = c.Client_ID
JOIN FREELANCER f
    ON pa.Freelancer_ID = f.Freelancer_ID
JOIN PROPOSAL pr
    ON pa.Proposal_ID = pr.Proposal_ID;