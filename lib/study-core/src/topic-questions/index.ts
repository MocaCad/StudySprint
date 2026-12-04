import { chemistryTopicQuestions, chemistryTopicSet } from "./chemistry";
import { csTopicQuestions, csTopicSet } from "./computer-science";
import { mathsTopicQuestions, mathsTopicSet } from "./maths";
import { physicsTopicQuestions, physicsTopicSet } from "./physics";

export const topicPracticeSets = [mathsTopicSet, physicsTopicSet, chemistryTopicSet, csTopicSet];
export const topicPracticeQuestions = [...mathsTopicQuestions, ...physicsTopicQuestions, ...chemistryTopicQuestions, ...csTopicQuestions];
