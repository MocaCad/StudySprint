import { chemistryTopicQuestions, chemistryTopicSet } from "./chemistry";
import { csTopicQuestions, csTopicSet } from "./computer-science";
import { hcfTypesQuestions, hcfTypesSet, mathsTopicQuestions, mathsTopicSet } from "./maths";
import { physicsTopicQuestions, physicsTopicSet } from "./physics";

export const topicPracticeSets = [hcfTypesSet, mathsTopicSet, physicsTopicSet, chemistryTopicSet, csTopicSet];
export const topicPracticeQuestions = [...hcfTypesQuestions, ...mathsTopicQuestions, ...physicsTopicQuestions, ...chemistryTopicQuestions, ...csTopicQuestions];
