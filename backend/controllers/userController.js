import mongoose from "mongoose";
import Meet from "../models/meetModel.js";
import User from "../models/userModel.js";
import News from "../models/newsModel.js";
import Event from "../models/eventModel.js";
import Project from "../models/projectModel.js";

export const getMeet = async (req, res) => {
  try {
    const meet = await Meet.find();
    if (!meet) {
      throw new Error("Meet Not Found");
    }
    res.status(200).json({ meet });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const getNews = async (req, res) => {
  try {
    const user = req.user;
    if (user.isAdmin) {
      const news = await News.find().populate("postedBy", "username").populate("college", "name");
      res.status(200).json({ message: "Latest Insights Fetched", news: news });
    } else {
      const news = await News.find({
        $or: [
          { postedBy: user._id }, // owners always see their own posts (incl. pending)
          {
            $and: [
              { $or: [{ college: user.college }, { isForAll: true }] },
              { isVerified: true },
            ],
          },
        ],
      }).populate("postedBy", "username").populate("college", "name");
      res.status(200).json({ message: "Latest Insights Fetched", news: news });
    }
  } catch (error) {
    res.status(400).json({ error: error.message, message: "ERROR IN SERVER" });
  }
};

export const getEvents = async (req, res) => {
  try {
    const user = req.user;
    if(user.isAdmin){
      const events = await Event.find().populate("college", "name").populate("postedBy", "username");
      res.status(200).json({ message: "Events Fetched", events: events });
    }else{
      const events = await Event.find({
        $or: [
          { postedBy: user._id }, // owners always see their own posts (incl. pending)
          {
            $and: [
              { $or: [{ college: user.college }, { isForAll: true }] },
              { isVerified: true },
            ],
          },
        ],
      }).populate("college", "name").populate("postedBy", "username");
      res.status(200).json({ message: "Events Fetched", events: events });
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const username = String(req.body?.username || "").trim();
    if (!username || username.length > 40) {
      return res.status(400).json({ error: "Username must be 1-40 characters" });
    }
    const taken = await User.findOne({ username, _id: { $ne: req.user._id } });
    if (taken) return res.status(400).json({ error: "Username Taken" });

    req.user.username = username;
    await req.user.save();
    res.status(200).json({
      message: "Profile Updated",
      user: { _id: req.user._id, username: req.user.username, college: req.user.college, isAdmin: req.user.isAdmin, isBlocked: req.user.isBlocked, contributions: req.user.contributions },
    });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ error: "Username Taken" });
    res.status(500).json({ error: "Something went wrong" });
  }
};

export const getProfile = async (req, res) => {
  try {
    const userId = req.params.id;
    if (!mongoose.isValidObjectId(userId)) throw new Error("User Not Found");
    const user = await User.findById(userId).select("username contributions college isBlocked").populate("college", "name");
    if (!user) {
      throw new Error("User Not Found");
    }
    res.status(200).json({ user: user });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
export const createProject = async (req, res) => {
  try {
    const user = req.user;
    const { title, description, link } = req.body;
    if (user.isBlocked) return res.status(403).json({ error: "Your Account is Blocked" });
    if (!title || !String(title).trim()) return res.status(400).json({ error: "title is required" });
    if (link && !/^https?:\/\//i.test(link)) return res.status(400).json({ error: "link must start with http(s)://" });

    const project = new Project({
      title,
      description,
      link,
      postedBy: user._id,
    });
    await project.save();
    res.status(200).json({ project });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 }).populate("postedBy", "username");
    res.status(200).json({ projects });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const ownerOrAdmin = (req, doc) =>
  req.user.isAdmin || (doc.postedBy && String(doc.postedBy) === String(req.user._id));

const deleteOwned = (Model, label) => async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: "invalid id" });
    const doc = await Model.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: `${label} not found` });
    if (!ownerOrAdmin(req, doc)) return res.status(403).json({ error: "Not allowed" });
    await doc.deleteOne();
    res.status(200).json({ message: `${label} Deleted` });
  } catch (error) {
    res.status(500).json({ error: "Something went wrong" });
  }
};
export const deleteProject = deleteOwned(Project, "Project");
export const deleteNews = deleteOwned(News, "News");
export const deleteEvent = deleteOwned(Event, "Event");
