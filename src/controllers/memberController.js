import mongoose from "mongoose";
import Member from "../models/Member.js";
import { successResponse } from "../utils/response.js";

function assertValidObjectId(id) {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid member ID");
    error.statusCode = 400;
    throw error;
  }
}

async function findMemberOrThrow(id) {
  assertValidObjectId(id);
  const member = await Member.findById(id);
  if (!member) {
    const error = new Error("Member not found");
    error.statusCode = 404;
    throw error;
  }
  return member;
}

export async function createMember(req, res, next) {
  try {
    const member = await Member.create(req.body);
    return successResponse(res, 201, "Member created successfully", member);
  } catch (error) {
    next(error);
  }
}

export async function getMembers(req, res, next) {
  try {
    const members = await Member.find().sort({ createdAt: -1 });
    return successResponse(res, 200, "Members retrieved successfully", members);
  } catch (error) {
    next(error);
  }
}

export async function getMemberById(req, res, next) {
  try {
    const member = await findMemberOrThrow(req.params.id);
    return successResponse(res, 200, "Member retrieved successfully", member);
  } catch (error) {
    next(error);
  }
}

export async function updateMember(req, res, next) {
  try {
    assertValidObjectId(req.params.id);
    const member = await Member.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!member) {
      const error = new Error("Member not found");
      error.statusCode = 404;
      throw error;
    }
    return successResponse(res, 200, "Member updated successfully", member);
  } catch (error) {
    next(error);
  }
}

export async function deleteMember(req, res, next) {
  try {
    const member = await findMemberOrThrow(req.params.id);
    await member.deleteOne();
    return successResponse(res, 200, "Member deleted successfully", member);
  } catch (error) {
    next(error);
  }
}
