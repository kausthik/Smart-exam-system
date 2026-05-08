/**
 * @typedef {'student'|'teacher'|'admin'} UserRole
 *
 * @typedef {Object} User
 * @property {string}   _id
 * @property {string}   name
 * @property {string}   email
 * @property {UserRole} role
 * @property {boolean}  isActive
 * @property {string}   [rollNumber]
 * @property {string}   [department]
 * @property {number}   [semester]
 * @property {string}   [employeeId]
 * @property {string[]} [subjects]
 * @property {string}   createdAt
 *
 * @typedef {Object} AuthState
 * @property {User|null} user
 * @property {boolean}   isAuthenticated
 * @property {boolean}   isLoading
 *
 * @typedef {'mcq'|'subjective'} QuestionType
 *
 * @typedef {Object} Question
 * @property {string}       _id
 * @property {QuestionType} type
 * @property {string}       text
 * @property {number}       marks
 * @property {object[]}     [options]
 * @property {string}       [modelAnswer]
 * @property {string[]}     [keywords]
 *
 * @typedef {'draft'|'published'|'active'|'completed'} ExamStatus
 *
 * @typedef {Object} Exam
 * @property {string}     _id
 * @property {string}     title
 * @property {string}     subject
 * @property {string}     description
 * @property {User}       teacher
 * @property {Question[]} questions
 * @property {number}     durationMinutes
 * @property {number}     totalMarks
 * @property {number}     passingMarks
 * @property {ExamStatus} status
 * @property {string}     createdAt
 */

export {};
