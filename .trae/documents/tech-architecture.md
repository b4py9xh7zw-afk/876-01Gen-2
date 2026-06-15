## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端 (React + Vite)"
        A["学员端页面"]
        B["教练后台页面"]
        C["状态管理 (Zustand)"]
        D["路由 (React Router)"]
        E["UI组件库 (Tailwind + lucide)"]
    end
    
    subgraph "后端 (Express + TypeScript)"
        F["认证模块"]
        G["题目管理 API"]
        H["错题记录 API"]
        I["学习统计 API"]
        J["用户管理 API"]
        K["预约建议算法"]
    end
    
    subgraph "数据层"
        L["SQLite 数据库"]
        M["题库数据"]
        N["用户数据"]
        O["错题记录"]
        P["学习记录"]
    end
    
    A & B --> D & C & E
    A & B --> F & G & H & I & J
    F & G & H & I & J & K --> L
    L --> M & N & O & P
```

## 2. 技术描述

- **前端**：React 18 + TypeScript + Tailwind CSS 3 + Zustand + React Router 6 + lucide-react
- **构建工具**：Vite 5
- **后端**：Express 4 + TypeScript
- **数据库**：SQLite（轻量级，便于部署和演示）
- **状态管理**：Zustand（轻量级，学习成本低）
- **图标**：lucide-react

## 3. 路由定义

### 学员端路由

| 路由 | 页面 | 说明 |
|------|------|------|
| /login | 登录页 | 学员/教练登录 |
| /student/home | 学员首页 | 学习概览、快捷入口 |
| /student/chapters | 章节列表 | 所有法规章节 |
| /student/practice/:chapterId | 章节练习 | 按章节刷题 |
| /student/wrong | 错题本 | 历史错题列表 |
| /student/exam | 模拟考试 | 全真模拟考试 |
| /student/exam/result | 考试结果 | 成绩展示 |
| /student/profile | 个人中心 | 学习统计 |

### 教练端路由

| 路由 | 页面 | 说明 |
|------|------|------|
| /coach/home | 教练首页 | 数据概览 |
| /coach/students | 学员列表 | 所有学员 |
| /coach/students/:studentId | 学员详情 | 易错分析、预约建议 |
| /coach/questions | 题库管理 | 题目CRUD |

## 4. API 定义

### 4.1 认证接口

```typescript
// POST /api/auth/login
interface LoginRequest {
  username: string;
  password: string;
  role: 'student' | 'coach';
}

interface LoginResponse {
  token: string;
  user: {
    id: number;
    username: string;
    role: 'student' | 'coach';
    name: string;
  };
}
```

### 4.2 题目接口

```typescript
interface Question {
  id: number;
  chapterId: number;
  chapterName: string;
  type: 'single' | 'judge'; // 单选/判断
  question: string;
  options: string[];
  answer: number; // 正确答案索引
  explanation: string; // 法规原文解释
  humanExplanation: string; // "讲人话"解释
  regulation: string; // 关联法规条款
  version: string; // 题库版本
  createdAt: string;
  updatedAt: string;
}

// GET /api/questions?chapterId=xxx
// GET /api/questions/:id
// POST /api/questions
// PUT /api/questions/:id
// DELETE /api/questions/:id
```

### 4.3 章节接口

```typescript
interface Chapter {
  id: number;
  name: string;
  description: string;
  questionCount: number;
  sort: number;
}

// GET /api/chapters
```

### 4.4 错题记录接口

```typescript
interface WrongRecord {
  id: number;
  studentId: number;
  questionId: number;
  question: Question; // 快照数据
  userAnswer: number;
  wrongCount: number;
  lastWrongAt: string;
  mastered: boolean;
  questionVersion: string; // 题目版本号
}

// GET /api/wrong-records?studentId=xxx
// POST /api/wrong-records
// PUT /api/wrong-records/:id
```

### 4.5 学习记录接口

```typescript
interface StudyRecord {
  id: number;
  studentId: number;
  date: string;
  questionCount: number;
  correctCount: number;
  wrongCount: number;
  duration: number; // 分钟
}

// GET /api/study-records?studentId=xxx
// POST /api/study-records
```

### 4.6 学员接口

```typescript
interface Student {
  id: number;
  username: string;
  name: string;
  avatar?: string;
  totalQuestions: number;
  correctRate: number;
  studyDays: number;
  registerDate: string;
  examSuggestion?: {
    suggest: boolean;
    reason: string;
    suggestDate?: string;
  };
}

// GET /api/students
// GET /api/students/:id
// GET /api/students/:id/weak-chapters
// GET /api/students/:id/exam-suggestion
```

### 4.7 考试记录接口

```typescript
interface ExamRecord {
  id: number;
  studentId: number;
  score: number;
  totalQuestions: number;
  correctCount: number;
  duration: number;
  passed: boolean;
  createdAt: string;
  wrongQuestionIds: number[];
}

// POST /api/exam-records
// GET /api/exam-records?studentId=xxx
```

## 5. 服务端架构图

```mermaid
flowchart TD
    A["Routes (路由层)"] --> B["Controllers (控制层)"]
    B --> C["Services (服务层)"]
    C --> D["Repositories (数据访问层)"]
    D --> E["SQLite 数据库"]
    
    subgraph "服务层"
        C1["AuthService"]
        C2["QuestionService"]
        C3["WrongRecordService"]
        C4["StudyService"]
        C5["StudentService"]
        C6["ExamService"]
        C7["SuggestionService"]
    end
    
    B --> C1 & C2 & C3 & C4 & C5 & C6 & C7
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    USER ||--o{ WRONG_RECORD : has
    USER ||--o{ STUDY_RECORD : has
    USER ||--o{ EXAM_RECORD : has
    CHAPTER ||--o{ QUESTION : contains
    QUESTION ||--o{ WRONG_RECORD : "appears in"
    
    USER {
        int id PK
        string username
        string password_hash
        string name
        string role
        datetime created_at
    }
    
    CHAPTER {
        int id PK
        string name
        string description
        int sort
        datetime created_at
    }
    
    QUESTION {
        int id PK
        int chapter_id FK
        string type
        string question
        string options
        int answer
        string explanation
        string human_explanation
        string regulation
        string version
        datetime created_at
        datetime updated_at
    }
    
    WRONG_RECORD {
        int id PK
        int student_id FK
        int question_id FK
        string question_snapshot
        int user_answer
        int wrong_count
        datetime last_wrong_at
        boolean mastered
        string question_version
        datetime created_at
    }
    
    STUDY_RECORD {
        int id PK
        int student_id FK
        date date
        int question_count
        int correct_count
        int wrong_count
        int duration
        datetime created_at
    }
    
    EXAM_RECORD {
        int id PK
        int student_id FK
        int score
        int total_questions
        int correct_count
        int duration
        boolean passed
        string wrong_question_ids
        datetime created_at
    }
```

### 6.2 建表语句

```sql
-- 用户表
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(50) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'student', -- student / coach
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 章节表
CREATE TABLE chapters (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  sort INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 题目表
CREATE TABLE questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chapter_id INTEGER NOT NULL,
  type VARCHAR(20) NOT NULL DEFAULT 'single', -- single / judge
  question TEXT NOT NULL,
  options TEXT NOT NULL, -- JSON array
  answer INTEGER NOT NULL,
  explanation TEXT,
  human_explanation TEXT,
  regulation VARCHAR(200),
  version VARCHAR(50) DEFAULT '1.0',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (chapter_id) REFERENCES chapters(id)
);

-- 错题记录表（包含题目快照，用于题库更新后回看）
CREATE TABLE wrong_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  question_id INTEGER NOT NULL,
  question_snapshot TEXT NOT NULL, -- JSON 快照，保存做题时的题目内容
  user_answer INTEGER NOT NULL,
  wrong_count INTEGER DEFAULT 1,
  last_wrong_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  mastered BOOLEAN DEFAULT 0,
  question_version VARCHAR(50) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id),
  FOREIGN KEY (question_id) REFERENCES questions(id)
);

-- 学习记录表
CREATE TABLE study_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  date DATE NOT NULL,
  question_count INTEGER DEFAULT 0,
  correct_count INTEGER DEFAULT 0,
  wrong_count INTEGER DEFAULT 0,
  duration INTEGER DEFAULT 0, -- 分钟
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id),
  UNIQUE(student_id, date)
);

-- 考试记录表
CREATE TABLE exam_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  score INTEGER NOT NULL,
  total_questions INTEGER DEFAULT 100,
  correct_count INTEGER NOT NULL,
  duration INTEGER NOT NULL,
  passed BOOLEAN NOT NULL,
  wrong_question_ids TEXT, -- JSON array
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id)
);

-- 索引
CREATE INDEX idx_questions_chapter ON questions(chapter_id);
CREATE INDEX idx_wrong_records_student ON wrong_records(student_id);
CREATE INDEX idx_wrong_records_question ON wrong_records(question_id);
CREATE INDEX idx_study_records_student ON study_records(student_id);
CREATE INDEX idx_exam_records_student ON exam_records(student_id);
```

## 7. 项目目录结构

```
.
├── src/                     # 前端源码
│   ├── components/          # 公共组件
│   │   ├── QuestionCard/    # 题目卡片
│   │   ├── NavBar/          # 导航栏
│   │   └── ...
│   ├── pages/               # 页面组件
│   │   ├── student/         # 学员端页面
│   │   ├── coach/           # 教练端页面
│   │   └── Login.tsx
│   ├── hooks/               # 自定义 hooks
│   ├── store/               # Zustand store
│   ├── utils/               # 工具函数
│   ├── types/               # TypeScript 类型定义
│   ├── api/                 # API 请求封装
│   └── App.tsx
├── api/                     # 后端源码
│   ├── routes/              # 路由
│   ├── controllers/         # 控制器
│   ├── services/            # 服务层
│   ├── repositories/        # 数据访问层
│   ├── models/              # 数据模型
│   ├── middleware/          # 中间件
│   ├── db/                  # 数据库初始化
│   └── index.ts
├── shared/                  # 前后端共享类型
├── migrations/              # 数据库迁移文件
└── public/                  # 静态资源
```
